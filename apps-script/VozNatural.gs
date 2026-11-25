/**
 * Biblioteca CEBI · proxy de voces naturales (Google Apps Script)
 * Guarda la clave de Azure aquí, donde nadie la ve, y devuelve el audio a la app.
 *
 * 1. script.google.com → Nuevo proyecto → pega este archivo.
 * 2. Cambia AZURE_KEY y AZURE_REGION por los de tu recurso "Speech" en Azure.
 * 3. Implementar → Nueva implementación → Aplicación web
 *    Ejecutar como: yo · Quién tiene acceso: cualquier persona → Implementar.
 * 4. Copia la URL que termina en /exec y pégala en js/config.js → voz.proxyUrl
 */
const AZURE_KEY = 'PEGA_AQUI_TU_CLAVE';
const AZURE_REGION = 'eastus';
const VOCES_PERMITIDAS = ['es-EC-AndreaNeural', 'es-EC-LuisNeural', 'es-CO-SalomeNeural', 'es-CO-GonzaloNeural', 'es-MX-DaliaNeural', 'es-MX-JorgeNeural'];
// Tope diario de caracteres: 15.000 al día ≈ 450.000 al mes, por debajo de los 500.000 gratuitos.
const TOPE_DIARIO = 15000;

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const ssml = String(body.ssml || '');
    if (!ssml || ssml.length > 2500) return out({ error: 'texto vacío o demasiado largo' });
    const voz = (ssml.match(/<voice name="([^"]+)"/) || [])[1];
    if (VOCES_PERMITIDAS.indexOf(voz) < 0) return out({ error: 'voz no permitida' });

    const cache = CacheService.getScriptCache();
    const clave = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, ssml));
    const guardado = cache.get(clave);
    if (guardado) return out({ audio: guardado });

    const texto = ssml.replace(/<[^>]+>/g, '');
    const props = PropertiesService.getScriptProperties(), hoy = Utilities.formatDate(new Date(), 'America/Guayaquil', 'yyyy-MM-dd');
    const usado = Number(props.getProperty('uso-' + hoy) || 0);
    if (usado + texto.length > TOPE_DIARIO) return out({ error: 'tope diario alcanzado' });

    const r = UrlFetchApp.fetch('https://' + AZURE_REGION + '.tts.speech.microsoft.com/cognitiveservices/v1', {
      method: 'post', contentType: 'application/ssml+xml', payload: ssml, muteHttpExceptions: true,
      headers: { 'Ocp-Apim-Subscription-Key': AZURE_KEY, 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'biblioteca-cebi' }
    });
    if (r.getResponseCode() !== 200) return out({ error: 'Azure respondió ' + r.getResponseCode() });
    props.setProperty('uso-' + hoy, String(usado + texto.length));
    const audio = Utilities.base64Encode(r.getContent());
    if (audio.length < 95000) cache.put(clave, audio, 21600);
    return out({ audio: audio });
  } catch (err) {
    return out({ error: String(err) });
  }
}
function doGet() { return out({ ok: true, servicio: 'voces Biblioteca CEBI' }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
