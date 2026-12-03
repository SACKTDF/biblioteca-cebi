/* =========================================================
   Configuración de la Biblioteca CEBI
   Edita estos valores y vuelve a subir el archivo.
   La guía paso a paso está en CONFIGURAR.md.
   ========================================================= */
window.CEBI_CONFIG = {
  colegio: 'Unidad Educativa CEBI',
  ciudad: 'Ambato, Ecuador',

  // Días de préstamo por defecto
  diasEstudiante: 7,
  diasDocente: 15,

  // --- 1. Base de datos compartida, cuentas y respaldos (Firebase, gratis) ---
  // Pega aquí los datos de tu proyecto (Firebase → Configuración del proyecto → Tus apps → Web).
  // Si lo dejas vacío, la app funciona en "modo local" (cada computador guarda sus datos).
  firebase: {
    apiKey: '',
    authDomain: '',        // ej.: 'biblioteca-cebi.firebaseapp.com'
    projectId: '',         // ej.: 'biblioteca-cebi'
    appId: '',
    // Correo(s) del administrador principal. Debe ser el MISMO que pusiste en firestore.rules.
    admins: ['tu.correo@cebi.edu.ec'],
    // Botones de inicio de sesión: 'google', 'microsoft' o ambos.
    providers: ['google', 'microsoft'],
    // Solo para Microsoft: 'common' acepta cualquier cuenta; o el ID del directorio del colegio.
    microsoftTenant: 'common'
  },

  // --- 2. Voces naturales (opcional) ---
  // Voces neuronales de Microsoft con acento ecuatoriano: Andrea (mujer) y Luis (hombre).
  // Opción A (recomendada): proxy en Google Apps Script → la clave queda oculta. Pega la URL /exec.
  // Opción B: clave de Azure directa (más simple; la clave queda visible en el código).
  voz: {
    proxyUrl: '',          // ej.: 'https://script.google.com/macros/s/AKfy.../exec'
    azureKey: '',          // solo para la opción B
    azureRegion: 'eastus', // región de tu recurso de Azure Speech
    mujer: 'es-EC-AndreaNeural',
    hombre: 'es-EC-LuisNeural'
  },

  // --- Antiguo: Google Sheets (se mantiene por compatibilidad; Firebase lo reemplaza) ---
  SHEETS_URL: '',
  SHEETS_KEY: '',

  // --- 3. Etiquetas con código de barras (impresora Zebra ZD220) ---
  // Tamaño del rollo de etiquetas en milímetros (ancho × alto).
  etiqueta: { ancho: 50, alto: 25 },

  // --- 4. Correos automáticos de préstamo ---
  // Se configuran en Google Apps Script (apps-script/Correos.gs). Ver CONFIGURAR.md, sección 3.

  // --- 6. Centro de investigación (OpenAlex) ---
  // Desde 2026 OpenAlex pide una clave gratuita (1 USD de uso al día). Lo mejor es el puente
  // apps-script/Investigacion.gs, que esconde la clave y guarda búsquedas repetidas.
  // Opción rápida: pegar la clave en openalexKey (queda visible en el código).
  investigacion: { proxyUrl: '', openalexKey: '' },

  // --- 5. Música de fondo ---
  // Vacío = música de dominio público incluida (Satie, Bach, Beethoven, Chopin, Glazunov).
  // Para usar música propia libre de derechos, copia los .mp3 en la carpeta musica/ y lístalos:
  // musica: [{ t: 'Título', a: 'Autor', src: 'musica/pieza.mp3', lic: 'Licencia' }],
  musica: [],

  // Portadas y datos de libros desde la web (Open Library / Google Books)
  portadasWeb: true,

  // Sala de lectura: true = los estudiantes pueden escribir cualquier búsqueda;
  // false = solo ven los temas sugeridos (Cuentos, Fábulas, Leyendas...).
  lecturaLibre: true
};
