// Service worker: badge, photo catalog (tienda.mercadona.es), matching and manually chosen photos.
importScripts('matcher.js');

const API = 'https://tienda.mercadona.es/api';
// The catalog varies by warehouse: several are combined to find more products.
// Sevilla first (closest to Andalucía) to get photos as soon as possible.
const WAREHOUSES = ['svq1', 'mad1', 'bcn1', 'vlc1', 'alc1'];
const WEEK = 7 * 24 * 3600 * 1000;
const MATCHER_VERSION = 3;          // bumping this recomputes cached photos

let index = null;          // in-memory catalog
let building = null;       // in-progress build promise

// ---------- Badge ----------
async function refreshBadge() {
  const { enabled } = await chrome.storage.local.get({ enabled: true });
  await chrome.action.setBadgeText({ text: enabled ? '' : 'OFF' });
  await chrome.action.setBadgeBackgroundColor({ color: '#8a948f' });
}
chrome.storage.onChanged.addListener((c, area) => {
  if (area === 'local' && 'enabled' in c) refreshBadge();
});
chrome.runtime.onInstalled.addListener(async () => {
  refreshBadge();
  const { matcherVersion } = await chrome.storage.local.get('matcherVersion');
  if (matcherVersion !== MATCHER_VERSION) {
    await chrome.storage.local.set({ photoCache: {}, matcherVersion: MATCHER_VERSION, catalogAt: 0 });
  }
});
chrome.runtime.onStartup.addListener(refreshBadge);

// ---------- Catalog ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJSON(url) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return r.json();
    } catch (e) { /* retry */ }
    await sleep(800 * (i + 1));
  }
  throw new Error('No se pudo leer ' + url);
}

async function buildIndex() {
  const top = await getJSON(`${API}/categories/?lang=es`);
  const ids = top.results.flatMap(c => c.categories.map(s => s.id));
  const out = new Map();
  const total = ids.length * WAREHOUSES.length;
  let done = 0, failed = 0;
  const status = () => chrome.storage.local.set({ catalogStatus: { state: 'building', done, total, count: out.size } });
  await status();

  const save = async (final) => {
    const list = [...out.values()].filter(p => p.t);
    index = list;
    await chrome.storage.local.set({
      catalog: list,
      catalogAt: final ? Date.now() : 0,           // 0 = incomplete, retried on next visit
      catalogStatus: final ? { state: 'ready', count: list.length, failed, at: Date.now() }
                           : { state: 'building', done, total, count: list.length },
      photoCache: {}                               // a bigger catalog may yield more photos
    });
  };

  for (const wh of WAREHOUSES) {
    const queue = [...ids];
    async function worker() {
      while (queue.length) {
        const id = queue.shift();
        try {
          const j = await getJSON(`${API}/categories/${id}/?lang=es&wh=${wh}`);
          for (const c of j.categories || []) for (const p of c.products || []) {
            if (out.has(p.id)) continue;
            const pi = p.price_instructions || {};
            out.set(p.id, {
              n: p.display_name,
              t: (p.thumbnail || '').split('?')[0],
              u: pi.unit_price, b: pi.bulk_price, s: pi.unit_size
            });
          }
        } catch (e) { failed++; }
        done++;
        if (done % 15 === 0) status();
        await sleep(60); // be gentle with their server
      }
    }
    await Promise.all([worker(), worker()]);
    // After the first warehouse the catalog is usable; the rest extend it.
    await save(wh === WAREHOUSES[WAREHOUSES.length - 1]);
  }
  return index;
}

async function getIndex(force) {
  if (!force && index && index.length) return index;
  if (building) return index && index.length ? index : building;
  if (!force) {
    const { catalog, catalogAt } = await chrome.storage.local.get(['catalog', 'catalogAt']);
    if (catalog && catalog.length) {
      index = catalog;
      if (Date.now() - (catalogAt || 0) < WEEK) return index;
      // Stale or incomplete: use what we have and refresh in the background.
      building = buildIndex().finally(() => { building = null; });
      return index;
    }
  }
  building = buildIndex().finally(() => { building = null; });
  return building;
}

// Stable key for manually chosen photos (normalized whitespace, uppercase)
const keyOf = name => String(name || '').replace(/\s+/g, ' ').trim().toUpperCase();

// ---------- Messages ----------
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  (async () => {
    if (msg.type === 'photos') {
      const idx = await getIndex(false);
      const { photoCache = {}, manualPhotos = {} } = await chrome.storage.local.get(['photoCache', 'manualPhotos']);
      const res = {};
      let changed = false;
      for (const it of msg.items) {
        const manual = manualPhotos[keyOf(it.name)];
        if (manual !== undefined) { res[it.name] = manual || null; continue; }
        const key = it.name + '|' + it.price;
        if (!(key in photoCache)) {
          const m = idx && idx.length ? mzMatch(idx, it.name, it.price, it.perKilo) : null;
          photoCache[key] = m ? m.t : null;
          changed = true;
        }
        res[it.name] = photoCache[key];
      }
      if (changed) chrome.storage.local.set({ photoCache });
      return res;
    }
    if (msg.type === 'candidates') {
      const idx = await getIndex(false);
      return idx && idx.length ? mzCandidates(idx, msg.name, msg.price, msg.perKilo, 9) : [];
    }
    if (msg.type === 'search') {
      const idx = await getIndex(false);
      return idx && idx.length ? mzSearch(idx, msg.q, 12) : [];
    }
    if (msg.type === 'setManual') {
      const { manualPhotos = {} } = await chrome.storage.local.get('manualPhotos');
      if (msg.url === undefined) delete manualPhotos[keyOf(msg.name)];   // revert to automatic
      else manualPhotos[keyOf(msg.name)] = msg.url;                      // url or '' (= no photo)
      await chrome.storage.local.set({ manualPhotos });
      return { ok: true };
    }
    if (msg.type === 'rebuild') {
      await getIndex(true);
      return { ok: true };
    }
  })().then(reply, e => reply({ error: String(e) }));
  return true; // async response
});
