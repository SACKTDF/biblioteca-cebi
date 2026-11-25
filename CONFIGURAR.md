# Configurar la Biblioteca CEBI

Hay dos configuraciones opcionales. Sin ninguna de las dos, la app sigue funcionando en **modo local**: cada computador guarda sus préstamos y la voz es la del navegador.

1. **Cuentas, roles, base de datos compartida y respaldos** (Firebase, gratis). Toma unos 20 minutos.
2. **Voces naturales** de hombre y mujer con acento ecuatoriano (Azure Speech, plan gratuito). Toma unos 15 minutos.

Todos los cambios se hacen en `js/config.js`. Después de editarlo, vuelve a subir el archivo a GitHub o Netlify.

---

## 1. Cuentas, roles y base de datos compartida (Firebase)

### Qué se obtiene

- **Estudiantes**: buscan, juegan y leen **sin cuenta**. Ven si un libro está disponible, pero no quién lo tiene.
- **Bibliotecario(a)**: entra con su correo del colegio y registra préstamos, devoluciones e inventario. Todo se ve al instante en todos los computadores.
- **Administrador**: además agrega o quita personal y restaura respaldos.
- **Respaldo automático cada día** en la nube; se guardan 30 días. También se puede descargar una copia al computador.
- **Sin internet**: los registros se guardan en el equipo y se envían solos cuando vuelve la conexión.

Los préstamos tienen nombres de estudiantes (menores de edad). Por eso las reglas de seguridad no dejan que nadie fuera del personal los lea, ni siquiera conociendo el enlace.

### Paso 1 · Crear el proyecto

1. Entra a <https://console.firebase.google.com> con una cuenta de Google **del colegio** (no personal).
2. **Agregar proyecto** → nombre: `biblioteca-cebi` → puedes desactivar Google Analytics → **Crear**.
3. El plan gratuito (Spark) es suficiente; no hace falta tarjeta.

### Paso 2 · Activar el inicio de sesión

1. Menú **Compilación → Authentication → Comenzar**.
2. Pestaña **Método de inicio de sesión** → **Google** → Habilitar → elige el correo de asistencia → Guardar.
3. Pestaña **Configuración → Dominios autorizados** → **Agregar dominio**: el dominio donde publicarás la app, por ejemplo `tu-usuario.github.io` o `biblioteca-cebi.netlify.app`.

Si el colegio usa **Microsoft 365** en lugar de Google, mira el apartado «Inicio de sesión con Microsoft» al final de esta sección.

### Paso 3 · Crear la base de datos y pegar las reglas

1. Menú **Compilación → Firestore Database → Crear base de datos**.
2. Ubicación: `southamerica-east1` (São Paulo), la más cercana a Ecuador → **Modo de producción** → Crear.
3. Pestaña **Reglas**: borra todo, pega el contenido de `firebase/firestore.rules` y **cambia** `tu.correo@cebi.edu.ec` por tu correo, en minúsculas.
4. **Publicar**.

### Paso 4 · Conectar la app

1. Ícono de engranaje → **Configuración del proyecto** → abajo, en «Tus apps», el ícono **`</>`** (Web) → apodo `biblioteca` → **Registrar app**.
2. Aparece un bloque `firebaseConfig`. Copia `apiKey`, `authDomain`, `projectId` y `appId` a `js/config.js`:

```js
firebase: {
  apiKey: 'AIzaSy…',
  authDomain: 'biblioteca-cebi.firebaseapp.com',
  projectId: 'biblioteca-cebi',
  appId: '1:123…:web:abc…',
  admins: ['tu.correo@cebi.edu.ec'],   // el MISMO correo que pusiste en las reglas
  providers: ['google'],                // o ['google', 'microsoft'], o ['microsoft']
  microsoftTenant: 'common'
},
```

> La `apiKey` de Firebase no es secreta: solo identifica el proyecto. La seguridad la dan las reglas del Paso 3.

### Paso 5 · Primer ingreso

1. Abre la app publicada → botón **Iniciar sesión** (arriba a la derecha) → entra con tu correo.
2. Quedas como **Administrador**. En ese mismo botón aparece **Personal de la biblioteca**: agrega el correo de cada bibliotecario(a).
3. Si ya usaban la app en modo local, en **Mantenimiento → Subir datos guardados en este navegador** pasas esos préstamos a la base compartida. Hazlo **una sola vez**, desde el computador que tenía los datos.

### Inicio de sesión con Microsoft (opcional)

1. En <https://portal.azure.com> → **Microsoft Entra ID → Registros de aplicaciones → Nuevo registro**.
2. Nombre: `Biblioteca CEBI`. URI de redirección: tipo **Web**, valor `https://TU-PROYECTO.firebaseapp.com/__/auth/handler`.
3. Copia el **Id. de aplicación (cliente)**. En **Certificados y secretos → Nuevo secreto de cliente**, copia el **Valor**.
4. En Firebase → Authentication → Método de inicio de sesión → **Microsoft** → pega los dos datos → Guardar.
5. En `config.js` agrega `'microsoft'` a `providers`. Si quieres que solo entren cuentas del colegio, cambia `microsoftTenant` por el **Id. de directorio (inquilino)** del colegio.

### Respaldos

- **Automático**: el primer bibliotecario que abre la app cada día crea un respaldo en la nube. Se guardan 30 días.
- **Manual**: Tu cuenta → **Crear respaldo ahora** o **Descargar copia a este equipo**. Se recomienda descargar una copia al mes y guardarla en el Drive del colegio.
- **Restaurar** (solo administrador): Tu cuenta → elige el día → **Restaurar** → escribe `RESTAURAR`. Antes de reemplazar, la app guarda una copia del estado actual por si te equivocas.

### Límites del plan gratuito

Firebase permite al día 50.000 lecturas y 20.000 escrituras gratuitas. Esta app está armada para gastar muy poco:

- cada visita de un estudiante cuesta unas 9 lecturas;
- un préstamo cuesta 3 escrituras.

Eso alcanza para varios miles de visitas al día. Si algún día se pasara, Firebase deja de responder hasta el día siguiente; no cobra nada en el plan gratuito.

---

## 2. Voces naturales (hombre y mujer, acento ecuatoriano)

Las voces del navegador suenan robóticas y muchos computadores solo traen voz de mujer. Con este paso, Draco, las fichas y los juegos hablan con las voces neuronales de Microsoft de Ecuador:

- **Andrea**: mujer.
- **Luis**: hombre.

Se elige entre ellas en el botón de accesibilidad (♿) → **Voz: Mujer / Hombre**.

Cada frase se descarga una sola vez y queda guardada en el equipo, así que se gasta muy poco. Si no hay internet, la app usa la voz del navegador automáticamente.

### Paso 1 · Crear el recurso de voz en Azure

1. Entra a <https://portal.azure.com> (cuenta gratuita; Microsoft puede pedir una tarjeta solo para verificar identidad).
2. **Crear un recurso** → busca **Speech** (Voz) → Crear.
3. Región: `East US` · Plan de tarifa: **Free F0** → Crear.
4. En el recurso: **Claves y punto de conexión** → copia la **Clave 1** y la **Región**.

El plan **F0** es gratuito y no cobra: cuando se acaba la cuota del mes, simplemente deja de responder hasta el mes siguiente, y la app vuelve a la voz del navegador. Revisa la cuota exacta de caracteres en la página de precios de Azure Speech.

### Paso 2 (recomendado) · Esconder la clave con Google Apps Script

Si pones la clave directo en `config.js`, cualquiera que mire el código puede verla y gastar tu cuota. El proxy la esconde:

1. <https://script.google.com> → **Nuevo proyecto** → pega `apps-script/VozNatural.gs`.
2. Cambia `AZURE_KEY` y `AZURE_REGION` por los tuyos.
3. **Implementar → Nueva implementación → Aplicación web** · Ejecutar como: **yo** · Acceso: **cualquier persona** → Implementar → autoriza.
4. Copia la URL que termina en `/exec` y pégala en `config.js`:

```js
voz: { proxyUrl: 'https://script.google.com/macros/s/AKfy…/exec', azureKey: '', azureRegion: 'eastus', mujer: 'es-EC-AndreaNeural', hombre: 'es-EC-LuisNeural' }
```

El proxy tiene un tope diario de caracteres (`TOPE_DIARIO`) para no pasarse de la cuota gratuita del mes.

### Opción rápida (sin proxy)

Pega la clave directo: `voz: { azureKey: 'TU_CLAVE', azureRegion: 'eastus', … }`. Funciona igual, pero la clave queda visible.

### Si no configuras nada

Usa **Microsoft Edge** en los computadores de la biblioteca. Edge ya trae «Andrea» y «Luis» de Ecuador con calidad natural, y la app los elige solos.
