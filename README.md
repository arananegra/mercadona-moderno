# Telecompra Moderna

Tema no oficial para la compra online de Mercadona (antes "Mercadona Moderno").

Extensión de Chrome (Manifest V3) que rediseña la web antigua de compra online de Mercadona
(`https://www.telecompra.mercadona.es/ns/principal.php`) para que se parezca a la tienda nueva
(`https://tienda.mercadona.es`), **sin cambiar ninguna funcionalidad**: solo cambia el aspecto.
Los botones nuevos son los originales de la web con otro estilo.

> Proyecto personal, no afiliado a Mercadona.

## Instalar (Chrome / Edge / Brave)

1. Descomprime el zip en una carpeta que no vayas a borrar.
2. Abre `chrome://extensions` y activa **Modo de desarrollador** (arriba a la derecha).
3. Si tenías una versión anterior, quítala. Pulsa **Cargar descomprimida** y elige la carpeta.
4. Recarga la web de Mercadona.

### Actualizar desde una versión anterior

1. Sustituye el contenido de tu carpeta por el del zip nuevo.
2. En `chrome://extensions` pulsa el icono de recargar (flecha circular) de la extensión.
3. Recarga la web de Mercadona.

## Usar

- **Icono de la extensión:** interruptores *Tema moderno* y *Fotos de productos*, y botón para
  actualizar el catálogo de fotos.
- **Alt+M** dentro de la web activa/desactiva el tema al momento, sin recargar.
- **Apariencia** (en el icono): *Automático* sigue el modo claro/oscuro del sistema;
  *Claro* y *Oscuro* lo fijan.

## Qué cambia

- Aspecto inspirado en tienda.mercadona.es: fondo blanco, Open Sans, productos en cuadrícula
  con foto grande y botón "Añadir al carro", cesta tipo panel con fotos.
- Listado de productos, buscador, menú de secciones, cesta, Mis listas, Guía de compra,
  ficha de producto, portada/acceso y Modificar pedido (lista y vista "Ver").
- Responsive: los paneles se adaptan al ancho de la ventana. Se ocultan el banner inferior
  y el carrusel "Recomendamos".
- Cesta con el nombre completo del producto (la web lo corta con "...").
- Buscador grande tipo píldora y menú de secciones con flecha y sección activa marcada.
- Ficha de producto en un diálogo encima del listado, con foto.
- Modo oscuro automático (o fijo desde *Apariencia*).

## Fotos

- Salen en el listado, en la cesta, en la ficha de producto y en la vista "Ver" de un pedido.
- Vienen del catálogo público de `tienda.mercadona.es` (sin claves ni cuentas), combinando
  5 almacenes. La primera descarga tarda 1–2 minutos; se guarda y se renueva cada semana.
- Si no hay coincidencia clara, no pone foto. **Pulsa sobre cualquier foto** (o "Sin foto")
  para elegirla a mano entre los productos parecidos; la elección se guarda para siempre.

## Seguridad y privacidad

- Solo cambia el aspecto. No pulsa botones, no envía formularios y no toca pedidos.
- El único dato que sale del navegador es la descarga del catálogo público de
  `tienda.mercadona.es`; tus pedidos no se envían a ningún sitio.

## Desarrollo

| Archivo | Qué hace |
|---|---|
| `manifest.json` | MV3. Content script (`modern.css` + `content.js`) en todos los frames de telecompra. |
| `modern.css` | Todo el tema, bajo `html.mz-on`. Capas en orden (las últimas mandan): v1, v2 "tienda nueva", portada, selector de fotos, v3 responsive, v4 buscador y menú, ficha, modo oscuro (`html.mz-dark`, solo redefine variables y lo que no se puede con ellas). |
| `content.js` | Clases `mz-on`/`mz-photos`/`mz-dark`, Alt+M, tamaños de los frames, alto del buscador, placeholders, fotos, selector manual y diálogo de la ficha de producto. |
| `background.js` | Descarga y guarda el catálogo de fotos; responde a `photos`, `candidates`, `search`, `setManual`, `rebuild`. |
| `matcher.js` | Emparejamiento de nombres de la web antigua con el catálogo. |
| `popup.html` / `popup.js` | Panel de la extensión (tema, fotos, apariencia). |
| `icons/` | Iconos de la extensión (dibujo en `store/icon.svg`). |
| `store/` | Ficha de la Chrome Web Store (`LISTING.md`) y `build.js`, que genera iconos, capturas e imagen promocional. |
| `docs/` | Web en GitHub Pages con la política de privacidad. |
| `tests/e2e.js` | Prueba automática con Playwright y páginas falsas de la web (~50 comprobaciones: buscador, menú, ficha, selector de fotos, responsive 640–1900, vista "Ver"). |

Prueba automática:

```sh
cd tests
npm run setup      # una vez: instala Playwright y Chromium
npm test           # sale con código ≠ 0 si algo falla; capturas en tests/out
npm run test:dark  # lo mismo con el sistema en modo oscuro
```

Pásala antes de cada cambio para detectar regresiones.

Crear el zip para instalar (sin la carpeta `tests`), desde la carpeta del proyecto:

```sh
zip -r telecompra-moderna-1.8.1.zip manifest.json *.js *.css *.html README.md icons
```
