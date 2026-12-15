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
const { top, linea, guia, cesta, ver, buscador, topbusc, menu, piebusc, sheet, cats, cat1 } = require('./fakes');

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
