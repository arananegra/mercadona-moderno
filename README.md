# Mercadona Moderno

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

## Novedades

### 1.8 — Modo oscuro

- Modo oscuro automático según el sistema (o fijo con *Apariencia* en el icono).
- Todos los colores del tema pasan a variables; el modo claro se ve igual que en la 1.7.
- Las fotos de productos van sobre un fondo claro para que no queden "recortadas" en blanco.
- Logotipos antiguos de la web sobre una pastilla blanca.
- Selector de fotos, ficha, calendario de tramos, Mapa web, Cookies, Accesibilidad y el
  propio panel de la extensión también en oscuro.
- La prueba automática comprueba el contraste del texto en claro y en oscuro.

### 1.7 — Buscador y menú izquierdo

- Buscador grande tipo píldora, como en la tienda nueva: lupa a la izquierda, texto
  "Buscar productos" (o "Buscar" si la columna es estrecha) y botón verde dentro del campo.
  El botón es el original de la web, así que buscar funciona igual (botón o Intro).
- "Marca" pasa a ser un filtro secundario, más pequeño, debajo.
- El frame del buscador es más alto (182 px; 152 px en ventanas bajas) y desaparece el pie
  decorativo de la columna.
- Menú de secciones con más aire, flecha en las secciones que se despliegan (gira al abrir),
  sección abierta en negrita y la sección que estás viendo marcada en verde.
- Columna izquierda algo más ancha en pantallas grandes (200 px hasta 1600 px, 230 px por encima).
- Probado de 640 a 1900 px de ancho.
- **Ficha de producto en un diálogo** encima del listado (en vez de ventana nueva), con la foto
  del producto. Se cierra con ×, Esc o pulsando fuera; "Abrir en ventana" la abre como antes.
  Ctrl/Cmd+clic o clic central siguen abriendo pestaña nueva.
- Ficha en ventana aparte: también con foto.
- Revisadas las demás secciones: formulario "Modificar Datos" con estilo nuevo y sin scroll
  horizontal; calendario de "Tramos de entrega" rediseñado; Mis listas, Guía de compra,
  Accesibilidad, Cookies, Mapa web y Últimas actualizaciones sin desbordes en ventanas estrechas.
- Prueba automática de regresiones (`tests/`).

### 1.6 — Pantallas pequeñas y grandes

- Paginación siempre visible al pie del listado, sin solaparse con los productos.
- Sin barras de scroll horizontales en ningún panel.
- Barra superior: si no cabe, se ocultan "Dónde estamos/Seguridad/Condiciones" para que
  "Modificar Pedido" se vea siempre.
- Cuadrícula de 6 columnas en pantallas grandes a 2 en las pequeñas; cabecera compacta.
- Lista de pedidos en tarjetas en paneles estrechos.
- Vista "Ver" y ficha de producto adaptadas a pantallas estrechas.

## Qué cambia

- Aspecto inspirado en tienda.mercadona.es: fondo blanco, Open Sans, productos en cuadrícula
  con foto grande y botón "Añadir al carro", cesta tipo panel con fotos.
- Listado de productos, buscador, menú de secciones, cesta, Mis listas, Guía de compra,
  ficha de producto, portada/acceso y Modificar pedido (lista y vista "Ver").
- Responsive: los paneles se adaptan al ancho de la ventana. Se ocultan el banner inferior
  y el carrusel "Recomendamos".
- Cesta con el nombre completo del producto (la web lo corta con "...").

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
zip -r mercadona-moderno-1.8.zip manifest.json *.js *.css *.html README.md
```
