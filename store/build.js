// Builds the Chrome Web Store assets: icons (icons/), screenshots and promo tile (store/out/).
// Uses the real extension, fake telecompra pages (store/pages.js) and the real public catalogue
// of tienda.mercadona.es, so the product photos are real. Takes ~2 minutes (catalogue download).
// Usage: cd tests && npm run setup && cd .. && node store/build.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const P = require('./pages');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'icons'), { recursive: true });

const top = `<html><head><title>Mercadona</title></head>
<frameset rows="34,*"><frame name="linea" src="linea.php">
<frameset cols="175,*"><frame name="toc" src="buscador.php">
<frameset rows="34,*"><frame name="topFrame" src="top.php">
<frameset cols="*,180"><frameset rows="60,*,55"><frame name="pedidoFrame" src="toppedido.php"><frame name="mainFrame" src="lista.php"><frame name="bottomFrame" src="peupagina.php"></frameset>
<frame name="rightFrame" src="cesta.php"></frameset></frameset></frameset></frameset></html>`;

function pageFor(u) {
	const p = new URL(u).pathname;
	const map = {
		'principal.php': top, 'linea.php': P.linea, 'buscador.php': P.buscador, 'topbuscador.php': P.topbusc,
		'menu.php': P.menu, 'piebuscador.php': P.piebusc, 'top.php': P.topMenu, 'toppedido.php': P.pedido,
		'lista.php': P.listing, 'peupagina.php': P.pie, 'cesta.php': P.basket, 'detall_producte.php': P.sheet,
	};
	return map[p.split('/').pop()];
}

(async () => {
	// Icons and promo tile, rendered from SVG/HTML
	{
		const b = await chromium.launch();
		const pg = await b.newPage();
		const svg = fs.readFileSync(path.join(__dirname, 'icon.svg'), 'utf8');
		for (const s of [16, 32, 48, 128]) {
			await pg.setViewportSize({ width: s, height: s });
			// Small sizes drop the transparent margin so the icon stays legible
			const vb = s <= 32 ? '12 12 104 104' : '0 0 128 128';
			await pg.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('viewBox="0 0 128 128"', `viewBox="${vb}" width="${s}" height="${s}"`)}</body></html>`);
			await pg.screenshot({ path: path.join(ROOT, 'icons', `icon${s}.png`), omitBackground: true });
		}
		await pg.setViewportSize({ width: 440, height: 280 });
		await pg.setContent(`<html><head><meta charset="utf-8"><style>
			body{margin:0;width:440px;height:280px;display:flex;align-items:center;gap:22px;padding:0 30px;box-sizing:border-box;
			background:linear-gradient(135deg,#f3faf5,#dff3e6);font-family:"Open Sans",system-ui,sans-serif;color:#10331f}
			svg{width:110px;height:110px;flex:none} h1{font-size:30px;line-height:1.05;margin:0 0 10px;font-weight:800}
			p{margin:0;font-size:15px;line-height:1.35;color:#2f5a40} small{display:block;margin-top:12px;font-size:11.5px;color:#5d7a68}
		</style></head><body>${svg.replace('viewBox="0 0 128 128"', 'viewBox="12 12 104 104"')}<div><h1>Telecompra<br>Moderna</h1>
		<p>Un diseño actual, con fotos y modo oscuro, para la compra online.</p><small>Tema no oficial para Mercadona</small></div></body></html>`);
		await pg.waitForTimeout(300);
		await pg.screenshot({ path: path.join(OUT, 'promo-440x280.png') });
		await b.close();
	}

	const art = {};
	{
		const b = await chromium.launch();
		const pg = await b.newPage();
		const render = async (w, h, html) => {
			await pg.setViewportSize({ width: w, height: h });
			await pg.setContent(`<html><body style="margin:0;background:transparent">${html}</body></html>`);
			return pg.screenshot({ omitBackground: true });
		};
		art.logo = await render(300, 60, `<div style="height:60px;display:flex;align-items:center;justify-content:center;font:800 30px system-ui,sans-serif;color:#00843d;letter-spacing:-.5px">Compra&nbsp;Online</div>`);
		const icon = d => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3d3d3d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
		art.print = await render(24, 24, icon('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'));
		art.zoom = await render(24, 24, icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6"/>'));
		art.blank = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
		await b.close();
	}

	const profile = path.join(OUT, 'profile');
	fs.rmSync(profile, { recursive: true, force: true });
	const ctx = await chromium.launchPersistentContext(profile, {
		headless: false, args: ['--headless=new', `--disable-extensions-except=${ROOT}`, `--load-extension=${ROOT}`]
	});
		// The telecompra pages are faked; the catalogue API and the photo CDN are real (public).
	await ctx.route('https://www.telecompra.mercadona.es/**', r => {
		const body = pageFor(r.request().url());
		if (body) return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body });
		const u = r.request().url();
		const png = /logomercahorizontal|logo_sec/.test(u) ? art.logo : /ico_imp/.test(u) ? art.print : /lupamas/.test(u) ? art.zoom : /\/imagenes\//.test(u) ? art.blank : null;
		if (png) return r.fulfill({ status: 200, contentType: 'image/png', body: png });
		return r.fulfill({ status: 404, body: '' });
	});
	const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
	const ext = new URL(sw.url()).host;

	// Download the catalogue first (the photos depend on it)
	const pop = await ctx.newPage();
	await pop.goto(`chrome-extension://${ext}/popup.html`);
	await pop.evaluate(() => new Promise(r => chrome.runtime.sendMessage({ type: 'photos', items: [{ name: 'LIMONES, MALLA 1 KG', price: '1,90', perKilo: '' }] }, r)));
	for (let i = 0; i < 40; i++) {
		const s = (await pop.evaluate(() => chrome.storage.local.get('catalogStatus'))).catalogStatus;
		if (s && s.state === 'ready') break;
		await pop.waitForTimeout(5000);
	}
	await pop.close();

	const page = await ctx.newPage();
	await page.setViewportSize({ width: 1280, height: 800 });
	const shot = async (name, scheme) => {
		await sw.evaluate(v => chrome.storage.local.set({ scheme: v }), scheme);
		await page.goto('https://www.telecompra.mercadona.es/ns/principal.php');
		await page.waitForTimeout(4500);
		if (name) await page.screenshot({ path: path.join(OUT, name) });
	};
	await shot('1-listado-claro.png', 'light');
	await shot('2-listado-oscuro.png', 'dark');
	// Product sheet in a dialog
	await shot(null, 'light');
	const main = page.frame({ name: 'mainFrame' });
	await main.click('a[href*="detall_producte"]', { force: true });
	await page.waitForTimeout(2500);
	await page.screenshot({ path: path.join(OUT, '3-ficha.png') });
	// Photo picker
	await main.press('.mz-sheet-x', 'Escape');
	await main.click('.mz-thumb');
	await page.waitForTimeout(1500);
	await page.screenshot({ path: path.join(OUT, '4-elegir-foto.png') });
	// Popup next to the page, dark
	await shot(null, 'dark');
	const p2 = await ctx.newPage();
	await p2.emulateMedia({ colorScheme: 'dark' });
	await p2.setViewportSize({ width: 260, height: 330 });
	await p2.goto(`chrome-extension://${ext}/popup.html`);
	await p2.waitForTimeout(500);
	const popupPng = await p2.screenshot();
	await p2.close();
	await page.evaluate(src => {
		const i = document.createElement('img');
		i.src = src;
		i.style.cssText = 'position:fixed;top:8px;right:16px;width:260px;z-index:9;border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.55)';
		document.documentElement.appendChild(i);
	}, 'data:image/png;base64,' + popupPng.toString('base64'));
	await page.waitForTimeout(300);
	await page.screenshot({ path: path.join(OUT, '5-modo-oscuro-y-ajustes.png') });

	const thumbs = await page.frame({ name: 'mainFrame' }).evaluate(() => [...document.querySelectorAll('.mz-thumb')].map(t => !t.classList.contains('mz-thumb-empty')));
	console.log(`photos found: ${thumbs.filter(Boolean).length}/${thumbs.length}`);
	await ctx.close();
	fs.rmSync(profile, { recursive: true, force: true });
	console.log('done ->', OUT);
})().catch(e => { console.error(e); process.exit(1); });
