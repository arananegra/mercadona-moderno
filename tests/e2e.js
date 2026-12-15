// End-to-end test for the extension, against fake copies of the telecompra pages.
// Usage: npm i playwright && npx playwright install chromium && node tests/e2e.js
// Env: EXT (extension folder, default repo root), OUT (screenshots/profile, default tests/out),
//      SCHEME ('light' or 'dark', default light).
const { chromium } = require('playwright');
const path = require('path');
const EXT = process.env.EXT || path.join(__dirname, '..');
const OUT = process.env.OUT || path.join(__dirname, 'out');
const SCHEME = process.env.SCHEME === 'dark' ? 'dark' : 'light'; // emulated system colour scheme
const ON = SCHEME === 'dark' ? 'mz-on mz-photos mz-dark' : 'mz-on mz-photos';
const sameClasses = (a, b) => a.split(' ').sort().join(' ') === b.split(' ').sort().join(' ');
require('fs').mkdirSync(OUT, { recursive: true });
const top = `<html><head><title>Mercadona</title></head>
<frameset rows="34,*"><frame name="linea" src="linea.php">
<frameset cols="175,*"><frame name="toc" src="buscador.php">
<frameset rows="34,*"><frame name="topFrame" src="linea.php">
<frameset cols="*,180"><frameset rows="60,*,55"><frame name="pedidoFrame" src="linea.php"><frame name="mainFrame" src="guia.php"><frame name="bottomFrame" src="linea.php"></frameset>
<frame name="rightFrame" src="cesta.php"></frameset></frameset></frameset></frameset></html>`;
const linea = `<html><body class="body_verde"><div class="mapaweb"><a>MAPA WEB</a></div></body></html>`;
const guia = `<html><body><div id="WzTtDiV"></div><div class="cabecera_ppal" id="Cabezera" style="height:420px"><div class="cab_producto"><h1 class="titulo_lista">JAMON</h1><div class="imagen"></div></div><div class="num_prod">14 productos encontrados.</div>
<div class="tablalista" style="height:360px;overflow:auto"><table class="tablaproductos" id="TaulaLlista"><thead><tr class="tablacabecera"><th class="tn1campo1">Descripción</th><th class="tn1campo2">Detalle</th><th>EUROS</th><th>Cantidad</th><th>Incluir</th></tr></thead><tbody>
<tr><td class="tdline lImpar"><span class="float_left">BAGUETTE JAMON Y QUESO CONGELADO, HACENDADO, PAQUETE 2 U - 250 G</span></td><td class="tdline3"><span class="tdcenter"><a href="../detall_producte.php?id=1" target="_blank" title="abre una nueva ventana">Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio1">2,10</span><br><span class="precio_ud">1 Kg: 8,40 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr>
<tr><td class="tdline lPar"><span class="float_left">PRODUCTO INVENTADO RARO, MARCA X, PAQUETE 1 U (PESO APROXIMADO DE LA UNIDAD 500 GR)</span></td><td class="tdline3"><a>Detalle</a></td><td class="tdline2"><span id="txtPrecio2">9,99</span></td><td><a class="suma_resta">-</a><input class="listaprod"><a class="suma_resta">+</a></td><td><img class="img_pointer2" src="x.png"></td></tr>
<tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 0 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio10">1,00</span><br><span class="precio_ud">1 Kg: 2,00 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 1 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio11">1,01</span><br><span class="precio_ud">1 Kg: 2,01 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 2 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio12">1,02</span><br><span class="precio_ud">1 Kg: 2,02 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 3 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio13">1,03</span><br><span class="precio_ud">1 Kg: 2,03 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 4 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio14">1,04</span><br><span class="precio_ud">1 Kg: 2,04 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 5 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio15">1,05</span><br><span class="precio_ud">1 Kg: 2,05 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 6 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio16">1,06</span><br><span class="precio_ud">1 Kg: 2,06 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 7 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio17">1,07</span><br><span class="precio_ud">1 Kg: 2,07 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 8 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio18">1,08</span><br><span class="precio_ud">1 Kg: 2,08 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 9 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio19">1,09</span><br><span class="precio_ud">1 Kg: 2,09 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 10 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio20">1,10</span><br><span class="precio_ud">1 Kg: 2,10 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr><tr><td class="tdline lImpar"><span class="float_left">PRODUCTO PRUEBA 11 CON NOMBRE BASTANTE LARGO, HACENDADO, PAQUETE 500 G</span></td><td class="tdline3"><span class="tdcenter"><a>Detalle del producto</a></span></td><td class="tdline2"><span id="txtPrecio21">1,11</span><br><span class="precio_ud">1 Kg: 2,11 Euros</span></td><td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td><td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr></tbody></table></div></div><div class="divbotnav"><span class="LeyendasSup numpaginas">Página 2 de 10</span><a class="botonsubmitmenu">Página anterior</a><a class="botonsubmitmenu">Volver</a><a class="botonsubmitmenu">Página siguiente</a></div></body></html>`;
const cesta = `<html><body class="fondomargen"><div class="tabticketvisible"><div id="divTicket"><table class="ticket" id="tblTicket"><tr><th id="col1">Desc</th><th id="col2">Cant</th><th id="col3">EUROS</th></tr>
<tr><td class="cell alto10"><p title="COLA ZERO (AZUCAR) ZERO (CAFEINA), HACENDADO, LATA PACK 6 x 330 ml - 1980 ml">COLA ZERO...</p></td><td class="cell celda201"><a class="suma_resta">-</a><span id="xc1Cant">2</span><a class="suma_resta">+</a></td><td class="cell celda211"><span id="xc1PTot"><span id="txtPrecioxc1"><script>document.write('4,20')</script></span></span></td><td class="cell celda221"></td><td class="cell celda231"></td></tr></table></div></div></body></html>`;
const ver = `<html><body><div class="marcopral"><div class="marcologo"><h1 class="titulogo">Pedido Nº: 1</h1></div><table class="tblista"><tr><th class="seccion">Ref.</th><th class="secciondes">Descripción</th><th class="seccion" id="cantidad1">Cantidad</th><th class="seccion" id="importe1">Importe</th></tr></table>
<table class="tblista"><tr><th class="seccion2"></th><th class="seccion2" colspan="3">CAFES</th></tr><tr><td class="campo"><span>1</span></td><td class="campodes"><span>CAFE MOLIDO DESCAFEINADO NATURAL , HACENDADO, PAQUETE 500 g</span></td><td class="campo alineado_derecha"><span id="txtCantidad1">1 UN</span></td><td class="campo"><span id="txtPrecio1">4,40</span></td></tr>
<tr><td class="campo"><span>2</span></td><td class="campodes"><span>COLA ZERO (AZUCAR) ZERO (CAFEINA), HACENDADO, LATA PACK 6 x 330 ml - 1980 ml</span></td><td class="campo alineado_derecha"><span id="txtCantidad2">2 UN</span></td><td class="campo"><span id="txtPrecio2">4,20</span></td></tr></table></div></body></html>`;

// Real left column (captured from the live site): buscador.php = frameset with search box, menu and footer
const buscador = `<html><head><title>Compra On Line</title></head><frameset rows="132,*,20" cols="*" frameborder="no" border="0" framespacing="0">
<frame name="topbusc" id="topbusc" scrolling="no" noresize src="topbuscador.php"><frame name="menu" id="menu" scrolling="auto" noresize src="menu.php"><frame name="piebusc" id="piebusc" scrolling="no" noresize src="piebuscador.php"></frameset></html>`;
const topbusc = `<html><head><title>Buscador</title><script>window.__searched = 0; function enviarSubmit(e){ if (document.Buscar.busc_ref.value.length > 0 && (e.which == 13 || e.type == "mouseup")) window.__searched++; return false; }</script></head>
<body class="colorfondo" marginwidth="0" marginheight="0"><form id="Buscar" name="Buscar" onsubmit="return false;" method="post" target="mainFrame" class="aqui" action="">
<div class="marcocentrado1"><div class="imagenlogo"><img alt="Logotipo de Mercadona" src="/imagenes/1574513918___logo_sec.gif" name="logo_merc"></div>
<div><div class="textobuscador1">Buscador</div><div class="cuerpo1 celdaBuscador">
<div class="textobuscador"><div class="textobuscador3"><label for="busc_ref">Producto:</label></div><input type="text" name="busc_ref" id="busc_ref" onkeyup="return enviarSubmit(event);" size="10" maxlength="150" class="caja"></div>
<div class="textobuscador2"><div class="textobuscador3"><label for="busc_marca">Marca:</label></div><div class="izqdoancho1"><input type="text" name="busc_marca" id="busc_marca" onkeyup="return enviarSubmit(event);" size="5" maxlength="30" class="caja"></div>
<div class="izqdoancho2"><input type="image" id="imgBuscar" onkeyup="return enviarSubmit(event);" onmouseup="return enviarSubmit(event);" src="/imagenes/serch_btn.png" alt="Buscar" class="tipoCursor imgBuscar"></div></div></div></div>
<div class="cuerposeccion"><a href="guia.php" target="mainFrame" class="textoseccion">SECCIONES</a></div></div></form></body></html>`;
// Menu with "Agua y refrescos > Aguas" open and "Sin gas" as the active section (as the site leaves it)
const menu = `<html><head><title></title></head><body class="fondoverde" marginwidth="0" marginheight="0"><ul id="ul0" class="ulnivel1">
<li id="elem1"><a id="elemT1" class="level1 textColor1" href="javascript:CambiarEstado(1)">    NAVIDAD</a></li>
<li id="elem24"><a id="elemT24" class="level1 textColor1" href="javascript:OpenProducto(24, 'lista.php?id_seccion=17221 ' )">   BAJADA PVP</a></li>
<li id="elem31" style="list-style-image: url(&quot;/imagenes/menys-n1.gif&quot;);"><a id="elemT31" class="level1 textColor1" href="javascript:CambiarEstado(31)">AGUA Y REFRESCOS</a><ul id="ul31" class="ulnivel2">
<li id="elem32" style="list-style-image: url(&quot;/imagenes/menys.gif&quot;);"><a id="elemT32" class="level2 textColor2" href="javascript:CambiarEstado(32)">AGUAS</a><ul id="ul32" class="ulnivel3">
<li id="elem33" style="list-style-image: url(&quot;/imagenes/menys-n4.gif&quot;);"><a id="elemT33" class="level3 textColor3" href="javascript:OpenProducto(33, 'lista.php?id_seccion=1244 ' )"> SIN GAS</a></li>
<li id="elem34"><a id="elemT34" class="level3 textColor3" href="javascript:OpenProducto(34, 'lista.php?id_seccion=1243 ' )"> CON GAS</a></li></ul></li>
<li id="elem42"><a id="elemT42" class="level2 textColor2" href="javascript:CambiarEstado(42)">REFRESCO DE NARANJA Y DE LIMON</a></li></ul></li>
<li id="elem423"><a id="elemT423" class="level1 textColor1" href="javascript:CambiarEstado(423)">LACTEOS, BEBIDAS Y POSTRES VEGETALES </a></li>
<li id="elem584"><a id="elemT584" class="level1 textColor1" href="javascript:CambiarEstado(584)">ZUMOS</a></li></ul></body></html>`;
const piebusc = `<html><body class="colorfondo3" marginwidth="0" marginheight="0"><h1 class="h1oculto"> </h1><div class="marcocentrado2"><img alt="" src="/imagenes/1574513918___sect_pie.gif"></div></body></html>`;

// Product sheet (structure captured from the live site)
const sheet = `<html><head><title>Detalle del producto</title></head><body class="body_verde"><div class="enlacessup"><ul><li><a class="enlacessup noprint" href="mapa.php">MAPA WEB</a></li></ul></div>
<div class="marco_altacliente"><div class="cabeceramerc noprint"><div class="bordeizqsup noprint"><img src="/imagenes/form1_01.gif" height="70" width="20" alt=""></div><h1 class="cabeceratextoh1 noprint marg20">Detalle del producto</h1><div class="cabeceralogo noprint"><a href="index.php" target="_top"><img src="/imagenes/form1_03.gif" height="70" width="320" alt="Logotipo"></a></div></div>
<div><div class="cuerpo detall"><div class="contenido"><div class="inter"><b>Descripción producto: </b>BAGUETTE JAMON Y QUESO CONGELADO, HACENDADO, PAQUETE 2 U - 250 G</div><div class="inter"><b>Fecha consulta:</b> 15/12/2026</div>
<div class="espacio"><hr><br></div><b>Información producto:</b><dl><div class="cabecera2"><h2>Información básica:</h2></div><dt>Nombre Alimento:</dt><dd>Baguette de jamón y queso</dd><dt>Marca:</dt><dd>HACENDADO</dd></dl>
<div><a class="botonsubmit" href="javascript: window.print();">Imprimir</a> <a class="botonsubmit" href="javascript: window.close();">Volver</a></div></div></div></div></div></body></html>`;
const cats = { results: [{ categories: [{ id: 1 }] }] };
const cat1 = { categories: [{ products: [
			{ id: 'a', display_name: 'Baguette jamón y queso Hacendado ultracongelada', thumbnail: 'https://prod-mercadona.imgix.net/images/baguette.jpg?x=1', price_instructions: { unit_price: '2.10', bulk_price: '8.40', unit_size: 0.25 } },
			{ id: 'b', display_name: 'Refresco cola Hacendado zero azúcar zero cafeína', thumbnail: 'https://prod-mercadona.imgix.net/images/cola.jpg', price_instructions: { unit_price: '2.10', bulk_price: '1.06', unit_size: 1.98 } },
			{ id: 'c', display_name: 'Café molido natural Hacendado', thumbnail: 'https://prod-mercadona.imgix.net/images/cafe.jpg', price_instructions: { unit_price: '4.40', bulk_price: '8.80', unit_size: 0.5 } }
		]}]};

// Left column (search box + section menu): fits its frame, original controls still usable
// Text whose colour is too close to the background behind it (WCAG ratio < 3).
// Runs inside a frame; returns a list of offending elements.
function lowContrast() {
	const parse = c => { const m = c.match(/[\d.]+/g); return m ? { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] } : null; };
	const lum = ({ r, g, b }) => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
	const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
	const canvas = getComputedStyle(document.documentElement).colorScheme.includes('dark') ? { r: 18, g: 18, b: 18 } : { r: 255, g: 255, b: 255 };
	const bgOf = e => {
		for (let a = e; a && a.nodeType === 1; a = a.parentElement) {
			const cs = getComputedStyle(a), c = parse(cs.backgroundColor);
			if (c && c.a > .5) return c;
			if (cs.backgroundImage !== 'none' && !cs.backgroundImage.startsWith('linear')) return null; // picture behind: can't tell
		}
		return canvas;
	};
	const out = [], seen = new Set();
	const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	for (let n; (n = w.nextNode());) {
		const e = n.parentElement;
		if (!n.textContent.trim() || !e || seen.has(e) || /SCRIPT|STYLE|OPTION/.test(e.tagName)) continue;
		seen.add(e);
		const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
		if (!r.width || !r.height || cs.visibility === 'hidden' || parseFloat(cs.fontSize) < 2) continue;
		const fg = parse(cs.color), bg = bgOf(e);
		if (fg && bg && ratio(fg, bg) < 3) out.push(`${e.tagName}.${e.className} "${n.textContent.trim().slice(0, 25)}" ${cs.color} on rgb(${bg.r},${bg.g},${bg.b})`);
	}
	return out;
}

async function leftColumn(page) {
	const toc = page.frame({ name: 'toc' }), busc = page.frame({ name: 'topbusc' }), menuF = page.frame({ name: 'menu' });
	const tocRows = await toc.evaluate(() => document.querySelector('frameset').getAttribute('rows'));
	const search = await busc.evaluate(() => {
		const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
		const box = id => document.getElementById(id).getBoundingClientRect();
		const inside = b => b.left >= 0 && b.right <= W + 0.5 && b.top >= 0 && b.bottom <= H + 0.5;
		const btn = box('imgBuscar');
		const hit = document.elementFromPoint(btn.left + btn.width / 2, btn.top + btn.height / 2);
		const sec = document.querySelector('a.textoseccion').getBoundingClientRect();
		const ref = document.getElementById('busc_ref');
		return { W, H, scrollX: document.documentElement.scrollWidth > W + 1, refInside: inside(box('busc_ref')), marcaInside: inside(box('busc_marca')), btnInside: inside(btn), btnHit: hit && hit.id, seccionesInside: sec.bottom <= H + 0.5, refHeight: Math.round(box('busc_ref').height), placeholder: ref.placeholder };
	});
	const menu = await menuF.evaluate(() => {
		const a = id => document.getElementById(id);
		const cs = (el, pseudo) => getComputedStyle(el, pseudo);
		return {
			scrollX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
			chevronOnBranch: cs(a('elemT1'), '::after').content !== 'none',
			noChevronOnLeaf: cs(a('elemT24'), '::after').content === 'none' || cs(a('elemT24'), '::after').content === 'normal',
			openBold: cs(a('elemT31')).fontWeight >= 700,
			activeBg: cs(a('elemT33')).backgroundColor,
			linkHeight: Math.round(a('elemT1').getBoundingClientRect().height)
		};
	});
	return { tocRows, search, menu };
}

(async () => {
	require('fs').rmSync(path.join(OUT, 'profile'), { recursive: true, force: true });
	const ctx = await chromium.launchPersistentContext(path.join(OUT, 'profile'), {
		headless: false, colorScheme: SCHEME, args: ['--headless=new', `--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`]
	});
	const route = async (r) => {
		const u = r.request().url();
		if (u.startsWith('chrome-extension://')) return r.continue(); // the extension's own pages (popup)
		const body = u.includes('principal') ? top : u.includes('detall_producte') ? sheet : u.includes('topbuscador') ? topbusc : u.includes('piebuscador') ? piebusc : u.includes('buscador.php') ? buscador : u.includes('menu.php') ? menu : u.includes('PedidoImprimir') ? ver : u.includes('guia') ? guia : u.includes('cesta') ? cesta : u.includes('tienda.mercadona.es/api/categories/1/') ? JSON.stringify(cat1) : u.includes('tienda.mercadona.es/api/categories/') ? JSON.stringify(cats) : u.includes('imgix') ? null : linea;
		if (body === null) return r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') });
		r.fulfill({ status: 200, contentType: u.includes('/api/') ? 'application/json' : 'text/html; charset=utf-8', body });
	};
	await ctx.route('**/*', route);
	let sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
	await sw.evaluate(() => 1);
	const page = await ctx.newPage();
	page.on('console', m => { if (m.type() === 'error') console.log('console error:', m.text()); });
	await page.setViewportSize({ width: 1300, height: 800 });
	await page.goto('https://www.telecompra.mercadona.es/ns/principal.php');
	await page.waitForTimeout(2500);
	const main = page.frame({ name: 'mainFrame' }), right = page.frame({ name: 'rightFrame' });
	const r = {};
	r.topOn = await page.evaluate(() => document.documentElement.className);
	r.cols = await page.evaluate(() => [...document.querySelectorAll('frameset')].map(f => f.getAttribute('rows') || f.getAttribute('cols')).join(' | '));
	r.mainCls = await main.evaluate(() => document.documentElement.className);
	r.thumbs = await main.evaluate(() => [...document.querySelectorAll('.mz-thumb')].map(t => t.className + ' ' + (t.querySelector('img')?.src || '-')));
	r.note = await main.evaluate(() => [...document.querySelectorAll('.mz-note')].map(n => n.textContent));
	r.ticketThumb = await right.evaluate(() => [...document.querySelectorAll('.mz-thumb')].map(t => t.className + ' ' + (t.querySelector('img')?.src || '-')));
	r.ticketName = await right.evaluate(() => getComputedStyle(document.querySelector('td.alto10 p'), '::after').content.slice(0, 40));
	r.left = await leftColumn(page);
	{
		const busc = page.frame({ name: 'topbusc' });
		await busc.fill('#busc_ref', 'leche');
		await busc.click('#imgBuscar');
		await busc.press('#busc_ref', 'Enter');
		r.searchFired = await busc.evaluate(() => window.__searched);
	}
	// "Ver ficha" opens a dialog with the sheet (and the listing photo) instead of a new window
	{
		const pagesBefore = ctx.pages().length;
		await main.click('a[href*="detall_producte"]', { force: true }); // text is drawn by ::after, Playwright sees a 0px font
		await page.waitForTimeout(1500);
		const sheetFrame = page.frames().find(f => f.url().includes('detall_producte'));
		r.sheet = {
			newWindow: ctx.pages().length > pagesBefore,
			dialog: await main.evaluate(() => !!document.querySelector('.mz-sheet iframe.mz-sheet-frame')),
			title: await main.evaluate(() => (document.querySelector('.mz-sheet-title') || {}).textContent),
			embedded: sheetFrame ? await sheetFrame.evaluate(() => document.documentElement.className) : null,
			headerHidden: sheetFrame ? await sheetFrame.evaluate(() => getComputedStyle(document.querySelector('.cabeceramerc')).display === 'none') : null,
			photo: sheetFrame ? await sheetFrame.evaluate(() => (document.querySelector('.mz-sheet-photo img') || {}).src || '') : null,
			scrollX: sheetFrame ? await sheetFrame.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) : null
		};
		await page.screenshot({ path: path.join(OUT, 'sheet.png') });
		if (r.sheet.dialog) await main.press('.mz-sheet-x', 'Escape');
		for (const p of ctx.pages().slice(pagesBefore)) await p.close(); // old behaviour: a new window
		await page.waitForTimeout(300);
		r.sheet.closedByEsc = await main.evaluate(() => !document.querySelector('.mz-sheet-backdrop'));
	}
	await main.focus('body').catch(()=>{}); await main.click('h1');
	await page.keyboard.press('Alt+KeyM'); await page.waitForTimeout(600);
	r.afterToggle = { top: await page.evaluate(() => document.documentElement.className), main: await main.evaluate(() => document.documentElement.className), cols: await page.evaluate(() => [...document.querySelectorAll('frameset')].map(f => f.getAttribute('rows') || f.getAttribute('cols')).join(' | ')), thumbVisible: await main.evaluate(() => getComputedStyle(document.querySelector('.mz-thumb')).display) };
	r.afterToggle.tocRows = await page.frame({ name: 'toc' }).evaluate(() => document.querySelector('frameset').getAttribute('rows'));
	r.afterToggle.placeholder = await page.frame({ name: 'topbusc' }).evaluate(() => document.getElementById('busc_ref').placeholder);
	await page.keyboard.press('Alt+KeyM'); await page.waitForTimeout(600);
	r.afterToggle2 = await main.evaluate(() => document.documentElement.className);
	// --- manual photo picker ---
	await main.click('.mz-thumb-empty');
	await page.waitForTimeout(800);
	r.picker = await main.evaluate(() => ({ open: !!document.querySelector('.mz-picker'), items: document.querySelectorAll('.mz-picker-item').length, msg: document.querySelector('.mz-picker-msg')?.textContent }));
	await main.fill('.mz-picker-search', 'cafe');
	await page.waitForTimeout(700);
	r.pickerSearch = await main.evaluate(() => [...document.querySelectorAll('.mz-picker-name')].map(e => e.textContent));
	await page.screenshot({ path: path.join(OUT, 'picker.png') });
	await main.click('.mz-picker-item');
	await page.waitForTimeout(800);
	r.afterPick = await main.evaluate(() => ({ open: !!document.querySelector('.mz-picker'), imgs: [...document.querySelectorAll('.mz-thumb img')].map(i => i.src.split('/').pop().split('?')[0]) }));
	r.manualStored = await sw.evaluate(async () => (await chrome.storage.local.get('manualPhotos')).manualPhotos);
	await right.click('.mz-thumb');
	await page.waitForTimeout(800);
	r.pickerFromTicket = { inMain: await main.evaluate(() => !!document.querySelector('.mz-picker')), inRight: await right.evaluate(() => !!document.querySelector('.mz-picker')) };
	await page.keyboard.press('Escape'); await page.waitForTimeout(300);
	r.closedByEsc = await main.evaluate(() => !document.querySelector('.mz-picker'));
	await page.screenshot({ path: path.join(OUT, 'e2e.png') });
	r.responsive = {};
	for (const [w,h] of [[1900,980],[1280,700],[1000,640],[760,520],[640,470]]) {
		await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(500);
		const m = page.frame({ name: 'mainFrame' }), rf = page.frame({ name: 'rightFrame' });
		r.responsive[w+'x'+h] = {
			cols: await page.evaluate(() => [...document.querySelectorAll('frameset')].map(f => f.getAttribute('rows') || f.getAttribute('cols')).join(' | ')),
			main: await m.evaluate(() => { const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight; const nav = document.querySelector('.divbotnav').getBoundingClientRect(); const tb = document.querySelector('table.tablaproductos > tbody'); const btns = [...document.querySelectorAll('.divbotnav > *')].map(e => e.getBoundingClientRect()); let overlap = false; for (let i=0;i<btns.length;i++) for (let j=i+1;j<btns.length;j++){const a=btns[i],b=btns[j]; if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1) overlap=true;} const list = document.querySelector('.tablalista').getBoundingClientRect(); return { W, H, scrollX: document.documentElement.scrollWidth > W + 1, navVisible: nav.bottom <= H + 1 && nav.top >= 0, navOverList: list.bottom > nav.top + 1, btnOverlap: overlap, gridCols: getComputedStyle(tb).gridTemplateColumns.split(' ').length }; }),
			left: await leftColumn(page),
			right: await rf.evaluate(() => ({ W: document.documentElement.clientWidth, scrollX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 })),
		};
		await page.screenshot({ path: path.join(OUT, `resp-${w}.png`) });
	}
	const p2 = await ctx.newPage(); await p2.setViewportSize({ width: 400, height: 700 }); await p2.goto('https://www.telecompra.mercadona.es/ns/PedidoImprimirns.php'); await p2.waitForTimeout(1500); r.ver400 = await p2.evaluate(() => ({ W: document.documentElement.clientWidth, scrollX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 })); await p2.screenshot({ path: path.join(OUT, 'ver400.png') });
	r.verThumbs = await p2.evaluate(() => [...document.querySelectorAll('.mz-thumb')].map(t => t.className + ' ' + (t.querySelector('img')?.src.split('?')[0] || '-')));
	// --- Appearance setting (popup): Oscuro / Claro / Automático, whatever the system scheme ---
	{
		const setScheme = async v => { await sw.evaluate(v => chrome.storage.local.set({ scheme: v }), v); await page.waitForTimeout(500); };
		const frames = () => [page, ...['topbusc', 'menu', 'mainFrame', 'rightFrame'].map(n => page.frame({ name: n }))];
		const classes = async () => Promise.all(frames().map(f => f.evaluate(() => document.documentElement.classList.contains('mz-dark'))));
		await page.setViewportSize({ width: 1300, height: 800 }); await page.waitForTimeout(400);
		await setScheme('dark');
		r.dark = { classes: await classes(), lowContrast: {} };
		for (const n of ['topbusc', 'menu', 'mainFrame', 'rightFrame']) r.dark.lowContrast[n] = await page.frame({ name: n }).evaluate(lowContrast);
		r.dark.lowContrast.ver = await p2.evaluate(lowContrast);
		const m = page.frame({ name: 'mainFrame' });
		r.dark.mainBg = await m.evaluate(() => getComputedStyle(document.body).backgroundColor);
		r.dark.photoTile = await m.evaluate(() => getComputedStyle(document.querySelector('.mz-thumb:not(.mz-thumb-empty)')).backgroundColor);
		await page.screenshot({ path: path.join(OUT, 'dark.png') });
		await m.click('.mz-thumb-empty'); await page.waitForTimeout(600);
		r.dark.pickerBg = await m.evaluate(() => getComputedStyle(document.querySelector('.mz-picker')).backgroundColor);
		r.dark.lowContrast.picker = (await m.evaluate(lowContrast)).filter(t => /picker/.test(t));
		await page.screenshot({ path: path.join(OUT, 'dark-picker.png') });
		await page.keyboard.press('Escape'); await page.waitForTimeout(300);
		await setScheme('light');
		r.light = { classes: await classes(), lowContrast: {} };
		for (const n of ['topbusc', 'menu', 'mainFrame', 'rightFrame']) r.light.lowContrast[n] = await page.frame({ name: n }).evaluate(lowContrast);
		await setScheme('auto');
		r.auto = { classes: await classes() };
		// Popup
		const pop = await ctx.newPage();
		await pop.goto(`chrome-extension://${new URL(sw.url()).host}/popup.html`); await pop.waitForTimeout(400);
		r.popup = { auto: await pop.evaluate(() => document.documentElement.className) };
		await pop.click('label:has(input[value=dark])'); await pop.waitForTimeout(300);
		r.popup.dark = await pop.evaluate(() => document.documentElement.className);
		r.popup.stored = await sw.evaluate(async () => (await chrome.storage.local.get('scheme')).scheme);
		r.popup.siteDark = await page.evaluate(() => document.documentElement.classList.contains('mz-dark'));
		await pop.screenshot({ path: path.join(OUT, 'popup-dark.png') });
		await pop.click('label:has(input[value=auto])'); await pop.close();
	}
	require('fs').writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(r, null, 1));

	// ---------- Assertions: every check must pass (exit code 1 otherwise) ----------
	const checks = [];
	const check = (name, ok, got) => checks.push({ name, ok: !!ok, got });
	check('theme classes on top document', sameClasses(r.topOn, ON), r.topOn);
	check('listing: photo matched for the baguette', r.thumbs[0] && r.thumbs[0].includes('baguette.jpg'), r.thumbs[0]);
	check('listing: unmatched products show "no photo"', r.thumbs.slice(1).every(t => t.startsWith('mz-thumb mz-thumb-empty')), r.thumbs.length);
	check('listing: weight note moved to its own line', r.note.length === 1, r.note);
	check('basket: photo matched without product id', r.ticketThumb[0] && r.ticketThumb[0].includes('cola.jpg'), r.ticketThumb);
	check('basket: full product name shown', r.ticketName.startsWith('"COLA ZERO'), r.ticketName);
	check('search frame taller (182,*,0)', r.left.tocRows === '182,*,0', r.left.tocRows);
	check('search: Enter and button both fire the original search', r.searchFired === 2, r.searchFired);
	check('menu: chevron on expandable sections only', r.left.menu.chevronOnBranch && r.left.menu.noChevronOnLeaf, r.left.menu);
	check('menu: open section bold, active section highlighted', r.left.menu.openBold && r.left.menu.activeBg !== 'rgba(0, 0, 0, 0)', r.left.menu);
	check('sheet: opens in a dialog, not a new window', r.sheet.dialog && !r.sheet.newWindow, r.sheet);
	check('sheet: embedded view hides its header and shows the photo', r.sheet.headerHidden && r.sheet.photo.includes('baguette.jpg') && /mz-embedded/.test(r.sheet.embedded), r.sheet);
	check('sheet: Escape closes the dialog', r.sheet.closedByEsc, r.sheet.closedByEsc);
	check('Alt+M restores original frames', r.afterToggle.cols === '34,* | 175,* | 34,* | *,180 | 60,*,55' && r.afterToggle.tocRows === '132,*,20', r.afterToggle);
	check('Alt+M removes classes and placeholders', r.afterToggle.top === '' && r.afterToggle.main === '' && r.afterToggle.placeholder === '' && r.afterToggle.thumbVisible === 'none', r.afterToggle);
	check('Alt+M again re-enables the theme', sameClasses(r.afterToggle2, ON), r.afterToggle2);
	check('photo picker opens', r.picker.open, r.picker);
	check('photo picker search finds catalogue items', r.pickerSearch.length >= 1, r.pickerSearch);
	check('photo picker choice applied and stored', !r.afterPick.open && r.afterPick.imgs.includes('cafe.jpg') && r.manualStored && Object.keys(r.manualStored).length >= 1, r.afterPick);
	check('picker from the narrow basket opens in the centre panel', r.pickerFromTicket.inMain && !r.pickerFromTicket.inRight, r.pickerFromTicket);
	check('picker closes with Escape', r.closedByEsc, r.closedByEsc);
	for (const [size, v] of Object.entries(r.responsive)) {
		const s = v.left.search, m = v.main;
		check(`${size}: no horizontal scroll (centre, basket, search, menu)`, !m.scrollX && !v.right.scrollX && !s.scrollX && !v.left.menu.scrollX, { m: m.scrollX, r: v.right.scrollX, s: s.scrollX, menu: v.left.menu.scrollX });
		check(`${size}: pagination visible, not over products, no overlaps`, m.navVisible && !m.navOverList && !m.btnOverlap, m);
		check(`${size}: at least 2 grid columns`, m.gridCols >= 2, m.gridCols);
		check(`${size}: search fields and button inside their frame`, s.refInside && s.marcaInside && s.btnInside && s.seccionesInside, s);
		check(`${size}: click on the search button reaches the original button`, s.btnHit === 'imgBuscar', s.btnHit);
	}
	check('"Ver" order view at 400px: no horizontal scroll', !r.ver400.scrollX, r.ver400);
	check('"Ver" order view: photos', r.verThumbs.some(t => t.includes('cola.jpg')), r.verThumbs);
	const dark = SCHEME === 'dark';
	check('appearance "Oscuro": dark mode in every frame', r.dark.classes.every(Boolean), r.dark.classes);
	check('dark: listing background is dark', /^rgb\((\d+), (\d+), (\d+)\)$/.test(r.dark.mainBg) && r.dark.mainBg.match(/\d+/g).every(v => +v < 60), r.dark.mainBg);
	check('dark: product photos on a light tile', r.dark.photoTile.match(/\d+/g).slice(0, 3).every(v => +v > 200), r.dark.photoTile);
	check('dark: photo picker is dark', r.dark.pickerBg.match(/\d+/g).slice(0, 3).every(v => +v < 60), r.dark.pickerBg);
	check('dark: no low-contrast text (search, menu, listing, basket, Ver, picker)', Object.values(r.dark.lowContrast).every(a => !a.length), r.dark.lowContrast);
	check('appearance "Claro": no dark mode even if the system is dark', r.light.classes.every(c => !c), r.light.classes);
	check('light: no low-contrast text', Object.values(r.light.lowContrast).every(a => !a.length), r.light.lowContrast);
	check(`appearance "Automático" follows the system (${SCHEME})`, r.auto.classes.every(c => c === dark), r.auto.classes);
	check('popup follows the system and switches to Oscuro', r.popup.auto === (dark ? 'dark' : '') && r.popup.dark === 'dark' && r.popup.stored === 'dark' && r.popup.siteDark, r.popup);

	const failed = checks.filter(c => !c.ok);
	for (const c of checks) console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}${c.ok ? '' : '  -> ' + JSON.stringify(c.got)}`);
	console.log(`\n${checks.length - failed.length}/${checks.length} passed. Screenshots and results.json in ${OUT}`);
	process.exitCode = failed.length ? 1 : 0;
	await ctx.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
