// Fake telecompra pages for the Chrome Web Store screenshots. Structure copied from the live
// site (scripts removed, no personal data: address, lists and orders are made up).
const f = require('../tests/fakes');

// What the site's own stylesheet does for these pages and the theme relies on
const base = `<style>.hidden,.ocult{position:absolute;left:-9999px}ul{list-style:none;margin:0;padding:0}
.mapaweb ul{display:flex;justify-content:flex-end;gap:4px}.mapaweb li{display:inline}.mapaweb a{color:inherit;text-decoration:none}
.botonestop{display:flex}.clsTab,.clsTabSelected{display:inline-block}.tablistaoculto{display:none}</style>`;

const linea = `<html><head><meta charset="utf-8">${base}</head><body class="body_verde"><div class="marcolineamapa"><div class="mapaweb"><ul>
<li><a href="politica_cookies.php">POLÍTICA DE COOKIES</a> &nbsp; |</li><li><a href="mapa.php">MAPA WEB</a> &nbsp; |</li>
<li><a href="#">ACCESIBILIDAD <img class="borde0" src="/imagenes/1574513918___abreVentana.png" alt=""></a> &nbsp; |</li>
<li><a href="#"> ÚLTIMAS ACTUALIZACIONES <img class="borde0" src="/imagenes/1574513918___abreVentana.png" alt=""></a></li></ul></div></div></body></html>`;

const topMenu = `<html><head><meta charset="utf-8">${base}</head><body class="estilo3"><h1 class="hidden">MENÚ</h1><div class="marcotop"><ul class="botonestop">
${['Inicio', 'Dónde Estamos', 'Seguridad', 'Condiciones generales', 'Modificar Datos', 'Tramos de entrega', 'Modificar Pedido']
	.map(t => `<li class="botontop"><a href="#" class="botonsubmitmenu">${t}</a></li>`).join('')}</ul></div></body></html>`;

const pedido = `<html><head><meta charset="utf-8">${base}</head><body class="estilo4"><div id="tdBotones" class="toppedido">
<span class="top_pedido">Nuevo Pedido - Calle Mayor, 1, 46001, Valencia</span></div></body></html>`;

const pie = `<html><head><meta charset="utf-8">${base}</head><body class="estilo8"><div id="divSPB" class="piepagina2 visiblesi"><img src="/imagenes/1574513920___esp/spb300.gif" alt=""></div></body></html>`;

// Real catalogue products, written the way telecompra names them
const fruit = [
	['PLATANO DE CANARIAS IGP, PIEZA (PESO APROXIMADO DE LA UNIDAD 160 GR)', '0,44', '2,75'],
	['UVA BLANCA SIN SEMILLAS, BANDEJA 600 G', '3,36', '5,60'],
	['MANZANA GOLDEN, PIEZA (PESO APROXIMADO DE LA UNIDAD 220 GR)', '0,44', '2,00'],
	['PERA CONFERENCIA, PIEZA (PESO APROXIMADO DE LA UNIDAD 180 GR)', '0,42', '2,35'],
	['LIMONES, MALLA 1 KG', '1,90', '1,90'],
	['MANDARINAS, 1,5 KG', '3,50', '2,33'],
	['KIWIS VERDES, BANDEJA 1,07 KG', '3,48', '3,25'],
	['AGUACATE, PIEZA (PESO APROXIMADO DE LA UNIDAD 190 GR)', '1,06', '5,60'],
	['PIÑA, PIEZA (PESO APROXIMADO DE LA UNIDAD 2 KG)', '3,91', '1,90'],
	['FRESON, BANDEJA 500 G', '6,00', '12,00'],
	['ARANDANOS, VASO 225 G', '3,20', '14,22'],
	['CEREZAS, BANDEJA 300 G', '3,82', '12,75'],
];
const row = ([name, price, kilo], i) => `<tr><td class="tdline ${i % 2 ? 'lPar' : 'lImpar'}"><span class="float_left">${name}</span></td>
<td class="tdline3"><span class="tdcenter"><a href="../detall_producte.php?id=${i + 1}" target="_blank">Detalle del producto</a></span></td>
<td class="tdline2"><span id="txtPrecio${i + 1}">${price}</span><br><span class="precio_ud">1 Kg: ${kilo} Euros</span></td>
<td class="tdcenter"><a class="suma_resta">-</a><input class="listaprod" value="1"><a class="suma_resta">+</a></td>
<td><img class="img_pointer2" id="imgCesta" src="x.png"></td></tr>`;
const listing = `<html><head><meta charset="utf-8"></head><body><div class="cabecera_ppal" id="Cabezera"><div class="cab_producto"><h1 class="titulo_lista">FRUTA DE TEMPORADA</h1><div class="imagen"></div></div>
<div class="num_prod">${fruit.length} productos encontrados.</div>
<div class="tablalista"><table class="tablaproductos" id="TaulaLlista"><thead><tr class="tablacabecera"><th class="tn1campo1">Descripción</th><th class="tn1campo2">Detalle</th><th>EUROS</th><th>Cantidad</th><th>Incluir</th></tr></thead><tbody>
${fruit.map(row).join('\n')}</tbody></table></div></div>
<div class="divbotnav"><span class="LeyendasSup numpaginas">Página 1 de 1</span><a class="botonsubmitmenu">Volver</a></div></body></html>`;

const basketItems = [
	['LECHE ENTERA, HACENDADO, BRIK 1 L', 'LECHE ENTERA, HACEN...', 6, '5,76'],
	['COLA ZERO (AZUCAR) ZERO (CAFEINA), HACENDADO, LATA PACK 6 X 330 ML - 1980 ML', 'COLA ZERO (AZUCAR)...', 1, '4,20'],
	['PLATANO DE CANARIAS IGP, PIEZA (PESO APROXIMADO DE LA UNIDAD 160 GR)', 'PLATANO DE CANARIA...', 6, '2,64'],
	['UVA BLANCA SIN SEMILLAS, BANDEJA 600 G', 'UVA BLANCA SIN SEM...', 1, '3,36'],
];
const basket = `<html><head><meta charset="utf-8">${base}</head><body class="fondomargen">
<div class="marcocesta1"><div class="l1"><img src="/imagenes/1574513918___ticket_bar.gif" class="imagencab" alt=""></div><div class="telefonoticket">800 500 220</div><div class="horarioticket">Horario: 9 a 21'30h de L a S</div></div>
<div id="idTabs" class="pestañas"><div id="tabs0" class="clsTabSelected"><h2 style="font-size: inherit">Ticket actual</h2></div><div id="tabs1" class="clsTab"><h2 style="font-size: inherit">Mis listas</h2></div></div>
<div id="tabTicket0" class="tabticketvisible"><div id="divTicket" class="marcoticket"><table class="ticket listadoprod" id="tblTicket"><thead><tr class="cab_ticket"><th id="col1" class="title celda7"><strong>Descripción</strong></th><th id="col2" class="title celda8"><strong>Cant.</strong></th><th id="col3" class="title celda9" colspan="3"><span id="monedaAct" class="monedaAct">EUROS</span></th></tr></thead><tbody>
${basketItems.map(([full, short, q, p], i) => `<tr><td class="cell alto10"><p title="${full}">${short}</p></td><td class="cell celda201"><a class="suma_resta">-</a><span id="xc${i}Cant">${q}</span><a class="suma_resta">+</a></td><td class="cell celda211"><span>${p}</span></td><td class="cell celda221"></td><td class="cell celda231"></td></tr>`).join('\n')}
</tbody></table></div>
<div class="lineaticket2"><div id="trTotal1" class="marcototales"><div class="celdaticket21"><strong>Tarifa de Servicio</strong></div><div class="celdaticket22"><span id="CostePreparacion">8,20 Eur.</span></div></div>
<div id="trTotal2" class="marcototales2"><div class="celdaticket23"><strong>Total</strong></div><div id="totalPts" class="celdaticket24">24,16 Eur.</div></div>
<div id="trBotones" class="lineabotonesticket"><ul class="listaplana"><div class="lineabotones11 tooltipalto"><div class="lineabotones1"><li><img src="../imagenes/ico_imp.png" id="imgImprimir" class="tipoCursor" alt=""></li></div></div>
<div class="lineabotones11"><div class="lineabotones1"><li><img id="imgZoom" class="tipoCursor" alt="" src="../imagenes/lupamas.png"></li></div></div><div class="clear"></div>
<div class="lineabotones1"><div class="lineabotones2"><li class="enlinia"><a href="#" class="botonsubmit" name="imgGuardar" id="imgGuardar">GUARDAR</a></li></div>
<div class="lineabotones2"><li class="enlinia"><a href="#" class="botonsubmit">FORMALIZAR</a></li></div></div></ul></div></div></div></body></html>`;

const menu = f.menu
	.replace('AGUA Y REFRESCOS', 'FRUTA Y VERDURA').replace('>AGUAS<', '>FRUTA<')
	.replace(' SIN GAS', ' FRUTA DE TEMPORADA').replace(' CON GAS', ' FRUTA TROPICAL')
	.replace('REFRESCO DE NARANJA Y DE LIMON', 'VERDURA');

const sheet = f.sheet
	.replace('BAGUETTE JAMON Y QUESO CONGELADO, HACENDADO, PAQUETE 2 U - 250 G', fruit[0][0])
	.replace('Baguette de jamón y queso', 'Plátano de Canarias').replace('HACENDADO', 'IGP Plátano de Canarias');

module.exports = { ...f, linea, topMenu, pedido, pie, listing, basket, menu, sheet };
