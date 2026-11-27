# Configurar la Biblioteca CEBI

Hay cuatro configuraciones. Sin ninguna, la app sigue funcionando en **modo local**: cada computador guarda sus préstamos y la voz es la del navegador.

1. **Cuentas, roles, base de datos compartida y respaldos** (Firebase, gratis). Toma unos 20 minutos.
2. **Voces naturales** de hombre y mujer con acento ecuatoriano (Azure Speech, plan gratuito). Toma unos 15 minutos.
3. **Correos automáticos** de salida, recordatorio 24 h antes y devolución (Google Apps Script, gratis). Necesita el punto 1. Toma unos 10 minutos.
4. **Lector Zebra DS2278 e impresora Zebra ZD220**. Toma unos 10 minutos.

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

---

## 3. Correos automáticos a quien se lleva un libro

Cuando se registra una salida con correo, la persona recibe:

| Momento | Correo |
|---|---|
| Al registrar la salida (o renovar) | Qué libro lleva, fecha y hora de salida, y hasta qué día lo tiene |
| 24 horas antes del plazo | Recordatorio para acercarse a la biblioteca |
| El día siguiente al plazo | Aviso de libro vencido (se puede apagar) |
| Al devolverlo | Confirmación de devolución |

El plazo vence a las **16:00** del día marcado en «Devolver hasta» (se cambia en `HORA_CIERRE`). Un robot de Google revisa cada 5 minutos, así que los correos salen aunque ningún computador de la biblioteca esté encendido. En la lista de préstamos aparece un sobre con el estado de cada correo.

### Paso 1 · Publicar las reglas nuevas
En Firebase → Firestore → Reglas, pega otra vez el contenido de `firebase/firestore.rules` y pulsa **Publicar** (se añadieron `patrons` y `notif`).

### Paso 2 · Crear el script
1. Con **la misma cuenta de Google dueña del proyecto Firebase**, entra a https://script.google.com y crea un proyecto llamado «Biblioteca CEBI · Correos».
2. Engranaje (Configuración del proyecto) → marca **Mostrar el archivo de manifiesto «appsscript.json»**.
3. Reemplaza `Código.gs` por el contenido de `apps-script/Correos.gs`, y `appsscript.json` por el de `apps-script/appsscript.json`.
4. Arriba de `Correos.gs` cambia `PROYECTO` por el ID de tu proyecto Firebase (el mismo `projectId` de `config.js`). Opcional: `NOMBRE_REMITENTE` y `RESPONDER_A` (el correo de la biblioteca, para que las respuestas lleguen ahí).

### Paso 3 · Probar y encender
1. Elige la función **probarCorreo** y pulsa **Ejecutar**. Google pide permisos: acepta (si dice «app no verificada», entra en *Configuración avanzada → Ir a…*). Te llega un correo de prueba.
2. Elige **instalar** y pulsa **Ejecutar**. Desde ese momento revisa cada 5 minutos.
3. Para apagarlo: ejecuta **desinstalar**.

### Cupo diario
- Cuenta de Gmail normal: unos **100 correos al día**.
- Cuenta institucional de Google Workspace (por ejemplo `@cebi.edu.ec` si el colegio usa Google): **1 500 al día**. Se recomienda usar esta.
- Si un correo rebota 3 veces (dirección mal escrita), el script deja de intentarlo y la lista lo marca en rojo.

### Directorio de usuarios
En Préstamos → **Usuarios** se pueden cargar estudiantes, docentes y administrativos desde un CSV (columnas: Nombre, Correo, Tipo, Curso, Código). Hay botón para bajar la plantilla. Al escribir el nombre o escanear el carnet, el correo se completa solo. Si se presta a alguien nuevo con correo, se guarda solo en el directorio.

---

## 4. Lector Zebra DS2278 e impresora Zebra ZD220

### Lector DS2278 + base CR2278
1. Conecta la base al computador por USB y coloca el lector en la base unos segundos (se empareja solo).
2. Viene de fábrica como **teclado USB (HID) con Enter al final**, que es lo que la app necesita. Si alguna vez se configuró distinto, escanea en la guía rápida del lector los códigos «USB HID Keyboard» y «Add Enter Key (Carriage Return)».
3. Prueba: abre el Bloc de notas y escanea un libro; debe aparecer el código y saltar de línea.

No hace falta instalar nada en la app. Con el rol de bibliotecario, el escaneo funciona en cualquier pantalla:

| Dónde estás | Qué hace el escaneo |
|---|---|
| Préstamos | Si el libro está en la biblioteca, lo prepara para préstamo; si está fuera, abre la devolución (Enter confirma) |
| Préstamos, carnet | Completa nombre, correo y curso |
| Inventario → Conteo con escáner | Marca el libro como verificado y avisa si pertenece a otro estante |
| Un ISBN que no está en el catálogo | Abre «Nuevo ingreso» con título, autor y editorial buscados en internet |
| Cualquier otra pantalla | Abre la ficha del libro |

### Impresora ZD220
1. Instala el driver «ZDesigner ZD220» desde zebra.com (Soporte → ZD220 → Drivers).
2. En Windows → Impresoras → ZDesigner ZD220 → Preferencias de impresión → **Tamaño de etiqueta**: el del rollo (la app asume **50 × 25 mm**; si el rollo es otro, cambia `etiqueta: { ancho, alto }` en `config.js`). Oscuridad: 15–20. Calibra la impresora (mantener el botón hasta 2 parpadeos).
3. En la app: Préstamos → **Etiquetas** → «Etiqueta de prueba». Al imprimir, elige la ZD220, márgenes **Ninguno**, escala 100 %.

Cada ejemplar tiene su código (ej. `PAI0123E02` = PAI-0123, ejemplar 2). Se pueden imprimir por estante, por ingresos desde una fecha, por búsqueda o escaneando. Los libros nuevos reciben el código `NUE-0001`, `NUE-0002`… y la app ofrece imprimir su etiqueta al guardarlos.
