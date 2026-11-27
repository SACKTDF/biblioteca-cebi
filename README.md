# Biblioteca CEBI · Ambato, Ecuador

Buscador de libros en 3D para la Unidad Educativa CEBI (Colegio del Mundo del IB). Funciona como un mini videojuego: Draco, el dragón guardián, sigue el cursor, cuenta datos curiosos y se enoja si lo molestas demasiado. Los estantes, los libros, el escudo y los banderines se pueden tocar.

## Qué hace

- **Mundo 3D**: once estantes de madera con los libros reales de cada hilera, escudo, banderines del IB y faroles. Todo se puede tocar.
- **Draco**: camina o vuela detrás del cursor, se deja levantar y soltar (arrástralo), cuenta datos curiosos de todo el mundo, suelta dichos ecuatorianos y se enoja si lo molestan mucho. Con el sonido encendido habla en voz alta.
- **Tutorial guiado**: la primera vez Draco pregunta si quieres el tutorial. Si aceptas, la pantalla se oscurece y una mano enguantada señala cada paso. Se repite desde el panel de accesibilidad.
- **Catálogo** de 4.686 títulos con búsqueda por cualquier dato y filtros.
- **Portadas**: la app busca la portada real de cada libro que aparece en pantalla (Open Library y Google Books, por ISBN o por título y autor). Si no existe en internet dibuja una, y el bibliotecario puede tomarle una foto al libro ("Cambiar portada").
- **Descubridor**: catálogo físico más repositorios abiertos.
- **Sala de lectura (Leer)**: libros de dominio público del Internet Archive que se abren y se leen dentro de la misma página.
- **Juegos de Draco**: siete juegos para Preescolar y PEP con tres niveles (memoria de portadas, huevos de Draco, contar libros, la letra escondida, arma el título, de la A a la Z, ¿dónde vive el libro?). Sin tiempo ni castigos, con pistas y voz.
- **Libro sorpresa**, **¿Qué leo hoy?** (tres preguntas y Draco recomienda) y **Mi mochila** (libros guardados y leídos).
- **Música de fondo** de aire andino, generada por la propia página (no usa grabaciones, así que no tiene derechos de autor).
- **Préstamos, inventario y reportes imprimibles** en modo Bibliotecario.
- **Lector de códigos Zebra DS2278**: préstamo y devolución escaneando, carnet que completa los datos, ingreso de libros nuevos por ISBN y conteo de inventario por estante.
- **Etiquetas con código de barras** para la impresora Zebra ZD220, una por ejemplar.
- **Correos automáticos**: aviso de salida, recordatorio 24 horas antes del plazo, aviso de vencido y confirmación de devolución (ver CONFIGURAR.md, sección 3).
- **Directorio de usuarios** (estudiantes, docentes, administrativos) importable desde CSV.

## Voz

En el panel de accesibilidad se elige voz de **mujer** u **hombre**. La app usa las voces del equipo y prefiere, en este orden: Ecuador, Colombia o Perú, resto de Latinoamérica, España. **Microsoft Edge** trae las voces naturales «Andrea» y «Luis» de Ecuador; en Chrome la voz suele ser español latino genérico.

## Proteger el código

Toda página web entrega su código al navegador, así que no se puede ocultar por completo. Esta carpeta ya viene con el código **minificado** (ilegible para copiar y modificar con facilidad), con aviso de derechos reservados y con `LICENSE.txt`. Para que nadie vea el repositorio:

- **Netlify** o **Cloudflare Pages** (gratis): arrastra esta carpeta a su panel y queda publicada sin repositorio público.
- **GitHub**: el repositorio puede ser privado, pero GitHub Pages con repositorio privado requiere plan de pago.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo y sube **todo el contenido de esta carpeta** (incluye `models/dragon.glb`).
2. En el repositorio entra a **Settings → Pages → Source: Deploy from a branch → main / (root)** y guarda.
3. En uno o dos minutos la app queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

> Abrir `index.html` con doble clic (`file://`) no carga el dragón, porque los navegadores bloquean el modelo 3D. Para probarla en tu computadora usa un servidor local, por ejemplo `python -m http.server` dentro de la carpeta, y abre `http://localhost:8000`.

## Dónde se guardan los datos

- **Sin configurar**: modo local. Cada computador guarda sus préstamos en su navegador.
- **Con Firebase (recomendado, gratis)**: hay cuentas con correo del colegio y tres roles (administrador, bibliotecario y lector), una base compartida en tiempo real y respaldos automáticos diarios. Los estudiantes no necesitan cuenta y nunca ven quién tiene un libro.

La guía paso a paso está en **CONFIGURAR.md**, junto con la de voces naturales de hombre y mujer.

## Modo bibliotecario

Con Firebase, el botón de la esquina superior derecha es **Iniciar sesión**, y solo las cuentas del personal pueden entrar al modo bibliotecario. En modo local, ese botón cambia entre **Estudiante** y **Bibliotecario**. Préstamos, inventario, reportes y herramientas solo aparecen en modo bibliotecario.

## Completar datos desde la web

**Herramientas → Completar con datos de la web** consulta Open Library por ISBN y agrega año, páginas, temas y portada a cada libro. Luego **Exportar datos web (CSV)** descarga esos datos para pegarlos en el Excel `Catalogo_Biblioteca_CEBI_2026.xlsx`.

## Actualizar el catálogo

El catálogo está en `data/books.js`. Para libros nuevos usa **Inventario → Ingreso**, que no requiere editar código. Si cambias mucho el Excel, se puede regenerar `books.js` a partir de él.

## Estructura

```
index.html          interfaz
css/styles.css      estilos (juego, NEE, impresión)
js/config.js        ajustes del colegio (días de préstamo, Google Sheets)
js/app.min.js       toda la aplicación (minificada)
apps-script/Code.gs servidor gratuito en Google Sheets
data/books.js       catálogo
img/                escudo CEBI, logos IB
models/dragon.glb   Draco (recoloreado con los colores CEBI)
```

## Créditos y licencias

- Logos del IB: © International Baccalaureate Organization, usados con fines institucionales internos del colegio autorizado.
- Modelo del dragón: revisa la licencia del archivo original antes de publicar el repositorio. Si exige atribución, agrégala aquí.
- three.js (MIT). Datos web: Open Library, OpenAlex y Gutendex (APIs abiertas).
