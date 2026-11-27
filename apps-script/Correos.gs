/**
 * Biblioteca CEBI · correos automáticos de préstamo
 * ---------------------------------------------------
 * Revisa la base de datos cada 5 minutos y envía, a quien se llevó el libro:
 *   1. Aviso de salida: qué libro, a qué hora salió y hasta cuándo devolverlo.
 *   2. Recordatorio: 24 horas antes de que venza el plazo.
 *   3. (Opcional) Aviso de libro vencido y confirmación de devolución.
 * No guarda nada fuera de la base del colegio y no tiene enlace público.
 *
 * Instalación (ver CONFIGURAR.md, sección 3):
 *   1. script.google.com → Nuevo proyecto, con la MISMA cuenta que creó el proyecto de Firebase.
 *   2. Pega este archivo. En Configuración del proyecto marca «Mostrar appsscript.json» y pega appsscript.json.
 *   3. Cambia PROYECTO. Ejecuta probarCorreo() y luego instalar(). Autoriza los permisos.
 */
const PROYECTO = 'biblioteca-cebi';          // projectId de Firebase (el mismo de js/config.js)
const NOMBRE_REMITENTE = 'Biblioteca CEBI';
const RESPONDER_A = '';                       // correo de la biblioteca para respuestas (opcional)
const HORA_CIERRE = 16;                       // el plazo vence ese día a esta hora (16 = 4 p. m.)
const ENVIAR_SALIDA = true;
const ENVIAR_RECORDATORIO = true;             // 24 h antes del vencimiento
const ENVIAR_VENCIDO = true;                  // un aviso al día siguiente de vencer
const ENVIAR_DEVOLUCION = true;               // confirmación cuando se registra la devolución
const MINUTOS = 5;                            // cada cuánto revisa
const ZONA = 'America/Guayaquil';

const H = 3600000, D = 24 * H;
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/* ---------------- revisión periódica ---------------- */
function revisar() {
  const lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  try {
    const loans = leerColeccion_('loans'), notif = leerColeccion_('notif'), now = Date.now();
    let enviados = 0;
    Object.keys(loans).forEach(id => {
      const L = loans[id]; if (!L || !L.email || !L.out) return;
      const n = notif[id] || {}, mes = mesDe_(L.out), limite = limite_(L.due), cambios = {};
      if ((n.errN || 0) >= 3) return;   // correo inválido: no insistir; se ve en la app como error
      try {
        if (L.ret) {
          if (ENVIAR_DEVOLUCION && (n.sal || n.rec || n.ven) && !n.dev && now - L.ret < 3 * D) { enviar_(L, 'devolucion', limite); cambios.dev = now; }
        } else {
          if (ENVIAR_SALIDA && !n.sal && now - L.out < 3 * D) { enviar_(L, 'salida', limite); cambios.sal = now; cambios.salDue = L.due; }
          else if (ENVIAR_SALIDA && n.sal && n.salDue && n.salDue !== L.due && L.due > n.salDue) { enviar_(L, 'renovacion', limite); cambios.salDue = L.due; }
          if (ENVIAR_RECORDATORIO && n.recDue !== L.due && limite - now <= D && limite > now) { enviar_(L, 'recordatorio', limite); cambios.rec = now; cambios.recDue = L.due; }
          if (ENVIAR_VENCIDO && n.venDue !== L.due && now > limite + H && now - limite < 7 * D) { enviar_(L, 'vencido', limite); cambios.ven = now; cambios.venDue = L.due; }
        }
        if (n.err && Object.keys(cambios).length) { cambios.err = null; cambios.errN = 0; }
      } catch (e) { cambios.err = String(e.message || e).slice(0, 120); cambios.errN = (n.errN || 0) + 1; console.warn(id, e.message); }
      if (Object.keys(cambios).length) { guardarNotif_(mes, id, Object.assign({}, n, cambios)); enviados += Object.keys(cambios).filter(k => !/Due|err/.test(k)).length; }
    });
    if (enviados) console.log('Correos enviados: ' + enviados);
  } finally { lock.releaseLock(); }
}

/* ---------------- correo ---------------- */
function enviar_(L, tipo, limite) {
  const nombre = String(L.name || '').split(' ')[0] || 'Hola';
  const salida = fechaLarga_(L.out, true), hasta = fechaLarga_(limite, true);
  const T = {
    salida: ['Préstamo registrado: «' + L.title + '»', 'Registramos tu préstamo',
      'Te llevaste un libro de la Biblioteca CEBI. Estos son los datos:', 'Tienes plazo hasta el <b>' + hasta + '</b>. Te enviaremos un recordatorio un día antes.'],
    renovacion: ['Préstamo renovado: «' + L.title + '»', 'Tu préstamo fue renovado', 'Ampliamos el plazo de tu préstamo:', 'Nueva fecha de devolución: <b>' + hasta + '</b>.'],
    recordatorio: ['Recordatorio: devuelve «' + L.title + '» mañana', 'Tu plazo vence en 24 horas',
      'Te recordamos que el plazo de tu préstamo está por cumplirse:', 'Acércate a la biblioteca a devolverlo hasta el <b>' + hasta + '</b>. Si todavía lo necesitas, pide una renovación en la biblioteca.'],
    vencido: ['Préstamo vencido: «' + L.title + '»', 'El plazo de tu préstamo venció',
      'El plazo para devolver este libro ya se cumplió:', 'Por favor, devuélvelo en la biblioteca lo antes posible. Otro compañero puede estar esperándolo.'],
    devolucion: ['Devolución recibida: «' + L.title + '»', '¡Gracias por devolver tu libro!', 'Registramos la devolución:', 'Esperamos verte pronto por la biblioteca.']
  }[tipo];
  const filas = [['Libro', esc_(L.title)], ['Código', esc_(L.bookId + (L.copy ? ' · ejemplar ' + L.copy : ''))], ['Salida', salida],
    tipo === 'devolucion' ? ['Devuelto', fechaLarga_(L.ret, true)] : ['Devolver hasta', '<b>' + hasta + '</b>'], ['Registrado por', esc_(L.by || 'Biblioteca')]];
  const color = tipo === 'vencido' ? '#B3261E' : tipo === 'recordatorio' ? '#9A6700' : '#05783F';
  const html = '<div style="font-family:Arial,Helvetica,sans-serif;background:#f3f5f8;padding:24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;border:1px solid #dde3ea">'
    + '<tr><td style="background:#173559;padding:18px 24px;color:#fff;font-size:18px;font-weight:bold">Biblioteca CEBI<div style="font-size:12px;font-weight:normal;opacity:.8">Unidad Educativa CEBI · Ambato</div></td></tr>'
    + '<tr><td style="padding:22px 24px;color:#1f2937;font-size:15px;line-height:1.55"><div style="font-size:20px;font-weight:bold;color:' + color + ';margin-bottom:10px">' + T[1] + '</div>'
    + '<p style="margin:0 0 12px">Hola, ' + esc_(nombre) + ". " + T[2] + '</p><table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:6px 0 14px">'
    + filas.map(f => '<tr><td style="padding:7px 10px;background:#f3f5f8;border:1px solid #e3e8ee;width:36%;color:#5b6470;font-size:13px">' + f[0] + '</td><td style="padding:7px 10px;border:1px solid #e3e8ee">' + f[1] + '</td></tr>').join('')
    + '</table><p style="margin:0">' + T[3] + '</p></td></tr>'
    + '<tr><td style="padding:14px 24px;background:#f8fafc;color:#5b6470;font-size:12px">Mensaje automático de la Biblioteca CEBI. Si crees que hay un error, acércate a la biblioteca o responde a este correo.</td></tr></table></div>';
  const opts = { to: L.email, subject: T[0], htmlBody: html, name: NOMBRE_REMITENTE };
  if (RESPONDER_A) opts.replyTo = RESPONDER_A;
  MailApp.sendEmail(opts);
}

/* ---------------- fechas (Ecuador, UTC-5) ---------------- */
function ymd_(ts) { return Utilities.formatDate(new Date(ts), ZONA, 'yyyy-MM-dd'); }
function mesDe_(ts) { return Utilities.formatDate(new Date(ts), ZONA, 'yyyy-MM'); }
function limite_(due) { const d = ymd_(due); return new Date(d + 'T' + String(HORA_CIERRE).padStart(2, '0') + ':00:00-05:00').getTime(); }
function fechaLarga_(ts, hora) {
  const p = Utilities.formatDate(new Date(ts), ZONA, 'u|d|M|yyyy|HH:mm').split('|');
  return DIAS[+p[0] % 7] + ' ' + p[1] + ' de ' + MESES[+p[2] - 1] + ' de ' + p[3] + (hora ? ', ' + p[4] : '');
}
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* ---------------- Firestore (REST con la cuenta dueña del proyecto) ---------------- */
function api_(path, method, body) {
  const url = 'https://firestore.googleapis.com/v1/projects/' + PROYECTO + '/databases/(default)/documents/' + path;
  const r = UrlFetchApp.fetch(url, { method: method || 'get', contentType: 'application/json', payload: body ? JSON.stringify(body) : undefined, muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROYECTO } });
  const code = r.getResponseCode(); if (code === 404) return null;
  if (code >= 300) throw new Error('Firestore ' + code + ': ' + r.getContentText().slice(0, 200));
  return JSON.parse(r.getContentText() || '{}');
}
// une los documentos de una colección (cada uno guarda un mapa "m" con muchos registros)
function leerColeccion_(name) {
  const out = {}; let token = '';
  do {
    const j = api_(name + '?pageSize=300' + (token ? '&pageToken=' + encodeURIComponent(token) : '')) || {};
    (j.documents || []).forEach(doc => { const m = desdeFs_({ mapValue: { fields: doc.fields || {} } }).m || {}; Object.keys(m).forEach(k => out[k] = m[k]); });
    token = j.nextPageToken || '';
  } while (token);
  return out;
}
function guardarNotif_(mes, id, data) {
  const path = 'notif/' + mes + '?updateMask.fieldPaths=' + encodeURIComponent('m.`' + id.replace(/`/g, '') + '`');
  api_(path, 'patch', { fields: { m: { mapValue: { fields: { [id]: haciaFs_(data) } } } } });
}
function desdeFs_(v) {
  if (v == null) return null;
  if ('stringValue' in v) return v.stringValue; if ('integerValue' in v) return Number(v.integerValue); if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue; if ('nullValue' in v) return null; if ('timestampValue' in v) return new Date(v.timestampValue).getTime();
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(desdeFs_);
  if ('mapValue' in v) { const o = {}, f = v.mapValue.fields || {}; Object.keys(f).forEach(k => o[k] = desdeFs_(f[k])); return o; }
  return null;
}
function haciaFs_(x) {
  if (x == null) return { nullValue: null };
  if (typeof x === 'number') return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
  if (typeof x === 'boolean') return { booleanValue: x };
  if (typeof x === 'string') return { stringValue: x };
  if (Array.isArray(x)) return { arrayValue: { values: x.map(haciaFs_) } };
  const f = {}; Object.keys(x).forEach(k => f[k] = haciaFs_(x[k])); return { mapValue: { fields: f } };
}

/* ---------------- instalación y pruebas ---------------- */
function instalar() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'revisar').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisar').timeBased().everyMinutes(MINUTOS).create();
  revisar();
  console.log('Listo: los correos se revisan cada ' + MINUTOS + ' minutos. Cuota diaria de correos disponible: ' + MailApp.getRemainingDailyQuota());
}
function desinstalar() { ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t)); console.log('Envío automático detenido.'); }
function probarCorreo() {
  const yo = Session.getActiveUser().getEmail(), now = Date.now();
  const L = { email: yo, name: 'Prueba Biblioteca', title: 'El principito', bookId: 'PAI-0001', copy: 1, out: now, due: now + 7 * D, by: 'Biblioteca CEBI' };
  enviar_(L, 'salida', limite_(L.due)); enviar_(L, 'recordatorio', limite_(L.due));
  console.log('Enviados 2 correos de prueba a ' + yo + '. Préstamos leídos de la base: ' + Object.keys(leerColeccion_('loans')).length);
}
