# Ficha para la Chrome Web Store

Texto listo para copiar en el panel de desarrollador
(https://chrome.google.com/webstore/devconsole). Las imágenes se generan con
`node store/build.js` en `store/out/`.

## Paquete

- Zip: `telecompra-moderna-<versión>.zip` (ver README, sección Desarrollo).
- Visibilidad: **Pública**.

## Ficha de Play Store → Detalles del producto

**Nombre** (sale del manifest): Telecompra Moderna – tema no oficial para Mercadona

**Resumen** (sale del manifest, máx. 132): Tema moderno no oficial para la compra online de
Mercadona (telecompra): diseño actual, fotos de productos y modo oscuro.

**Descripción:**

```
Telecompra Moderna cambia el aspecto de la web de compra online de Mercadona
(www.telecompra.mercadona.es) para que sea más cómoda y actual, sin cambiar cómo funciona.

QUÉ HACE
• Productos en cuadrícula con foto grande, precio claro y botón "Añadir al carro".
• Fotos de los productos en el listado, la cesta, los pedidos y la ficha (sacadas del catálogo
  público de tienda.mercadona.es). Si una foto no encaja, pulsa sobre ella y elige otra.
• Buscador grande y menú de secciones más claro, con la sección actual marcada.
• Ficha del producto en una ventana encima del listado, sin abrir pestañas nuevas.
• Modo oscuro automático, o fijo desde el icono (Automático / Claro / Oscuro).
• Se adapta al tamaño de la ventana, de pantallas pequeñas a monitores grandes.
• Alt+M activa o desactiva el tema al momento.

PRIVACIDAD
• No recoge ni envía tus datos: todo ocurre en tu navegador.
• No toca tu cesta ni tus pedidos: los botones son los de la propia web con otro estilo.

AVISO
Extensión no oficial y sin relación con Mercadona, S.A. "Mercadona" es una marca de su
titular y se menciona solo para indicar con qué web funciona.
```

**Categoría:** Estilo de vida → Compras (o "Herramientas" si no aparece).
**Idioma:** Español.

**Gráficos:**
- Icono de la tienda 128×128: `icons/icon128.png`
- Capturas 1280×800: `store/out/1-listado-claro.png` … `5-modo-oscuro-y-ajustes.png`
- Imagen promocional pequeña 440×280: `store/out/promo-440x280.png`

**Sitio web oficial / asistencia:** https://github.com/arananegra/mercadona-moderno
(asistencia: …/issues)

## Prácticas de privacidad

**Finalidad única:**
```
Cambiar el aspecto de la web de compra online de Mercadona (www.telecompra.mercadona.es)
por un diseño moderno y adaptable, con fotos de producto y modo oscuro, sin cambiar su
funcionamiento.
```

**Justificación de permisos:**

- `storage`:
  ```
  Guardar los ajustes del usuario (tema, fotos, apariencia), las fotos elegidas a mano y una
  copia local del catálogo público de productos para poner fotos sin descargarlo en cada visita.
  ```
- `unlimitedStorage`:
  ```
  La copia local del catálogo público de productos (unos 5.000 productos con nombre, precio y
  enlace a la foto) puede superar el límite estándar de chrome.storage.local.
  ```
- Permiso de host `https://tienda.mercadona.es/api/*`:
  ```
  Descargar el catálogo público de productos de tienda.mercadona.es (solo lectura) para emparejar
  cada producto de la web antigua con su foto. No se envía ningún dato del usuario.
  ```
- Script de contenido en `https://www.telecompra.mercadona.es/*`:
  ```
  Es la web que la extensión rediseña: aplica la hoja de estilos, ajusta el tamaño de los paneles
  y añade las fotos. No envía formularios ni pulsa botones.
  ```

**¿Usas código remoto?** No. (La tipografía Open Sans se carga como hoja de estilos de Google
Fonts; no es código ejecutable.)

**Uso de datos:** no marcar ninguna categoría. El contenido de la web solo se procesa
localmente en el navegador y nunca sale de él. Marcar las tres certificaciones:
- No vendo ni transfiero datos de usuarios a terceros fuera de los casos de uso aprobados.
- No uso ni transfiero datos de usuarios para fines no relacionados con la finalidad única.
- No uso ni transfiero datos de usuarios para determinar solvencia o con fines de préstamo.

**Política de privacidad:** https://arananegra.github.io/mercadona-moderno/privacy.html
