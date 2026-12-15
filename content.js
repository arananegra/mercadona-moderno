// Telecompra Moderna: runs in every telecompra frame.
//  - Adds/removes the "mz-on" (theme), "mz-photos" (photos) and "mz-dark" (dark mode) classes on <html>.
//  - In the top document, resizes the frames to fit the window.
//  - In the left column, gives the search box more room and adds placeholders.
//  - In product listings, the basket and the order view, adds a photo per product.

(() => {
  const root = document.documentElement;
  const isTop = window === window.top;
  const state = { enabled: true, photos: true, scheme: 'auto' }; // scheme: 'auto' | 'light' | 'dark'
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  // ---------- Frame sizes (responsive) ----------
  const originals = new Map();

  function layoutFor(w) {
    if (w < 700) return { left: 128, right: 176 };
    if (w < 900) return { left: 140, right: 200 };
    if (w < 1200) return { left: 170, right: 240 };
    if (w < 1600) return { left: 200, right: 290 };
    return { left: 230, right: 330 };
  }

  function applyLayout() {
    if (!isTop) return;
    const sets = [...document.querySelectorAll('frameset')];
    if (!sets.length) return;
    sets.forEach(fs => {
      if (!originals.has(fs)) originals.set(fs, { rows: fs.getAttribute('rows'), cols: fs.getAttribute('cols') });
    });
    if (!state.enabled) {
      originals.forEach((v, fs) => {
        if (v.rows != null) fs.setAttribute('rows', v.rows);
        if (v.cols != null) fs.setAttribute('cols', v.cols);
      });
      return;
    }
    const l = layoutFor(window.innerWidth);
    originals.forEach((v, fs) => {
      // legal-links strip (frame "linea") is shorter on short windows
      if (fs.querySelector(':scope > frame[name="linea"]')) fs.setAttribute('rows', `${window.innerHeight < 640 ? 24 : 34},*`);
      if (/^\d+,\*$/.test(v.cols || '')) fs.setAttribute('cols', `${l.left},*`);        // menu | rest
      if (/^\*,\d+$/.test(v.cols || '')) fs.setAttribute('cols', `*,${l.right}`);       // centre | basket
      if (/^\d+,\*,\d+$/.test(v.rows || '')) {
        // shorter order strip on short windows; no bottom banner
        const top = window.innerHeight < 720 ? 46 : v.rows.split(',')[0];
        fs.setAttribute('rows', `${top},*,0`);
      }
    });
  }

  // ---------- Left column (buscador.php): taller search box ----------
  // This document is just a frameset rows="132,*,20" [topbusc | menu | piebusc].
  // The search frame gets more height (less on short windows) and the footer,
  // which is only decoration, is removed. Disabling restores the original value.
  function searchRowsFor(h) {
    return h < 600 ? 152 : 182;
  }

  function applySearchLayout() {
    const fs = document.querySelector('frameset');
    if (!fs || !fs.querySelector(':scope > frame[name="topbusc"]')) return;
    if (fs.dataset.mzRows == null) fs.dataset.mzRows = fs.getAttribute('rows') || '';
    if (!state.enabled) {
      fs.setAttribute('rows', fs.dataset.mzRows);
      return;
    }
    let h = window.innerHeight;
    try { h = window.top.innerHeight; } catch (e) { /* no access: use our own */ }
    fs.setAttribute('rows', `${searchRowsFor(h)},*,0`);
  }

  // Search box placeholders (topbuscador.php): "Buscar productos" if it fits, otherwise "Buscar".
  function applySearchHints() {
    const ref = document.getElementById('busc_ref');
    const brand = document.getElementById('busc_marca');
    if (!ref || !brand || !document.getElementById('imgBuscar')) return;
    if (!state.enabled) {
      ref.removeAttribute('placeholder');
      brand.removeAttribute('placeholder');
      return;
    }
    const cs = getComputedStyle(ref);
    const room = ref.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const long = 'Buscar productos';
    ref.placeholder = ctx.measureText(long).width <= room - 2 ? long : 'Buscar';
    brand.placeholder = brand.clientWidth >= 130 ? 'Marca (opcional)' : 'Marca';
  }

  // ---------- Photos ----------
  const thumb = url => `${url}?fit=crop&w=360&h=360&auto=format`;

  // Original product name (without our notes or thumbnail)
  function nameOf(td) {
    const c = td.cloneNode(true);
    c.querySelectorAll('.mz-note, .mz-thumb').forEach(e => e.remove());
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  const fmt = n => n.toFixed(2).replace('.', ',');

  function placeholder(td) {
    td.classList.add('mz-has-thumb');
    const ph = document.createElement('span');
    ph.className = 'mz-thumb mz-thumb-loading';
    td.prepend(ph);
    return ph;
  }

  // Product listing: name + price + price per kg
  function listingItems() {
    return [...document.querySelectorAll('table.tablaproductos tr')]
      .filter(r => r.querySelector('td.tdline') && r.querySelector('a.suma_resta, input.listaprod') && !r.querySelector('.mz-thumb'))
      .map(r => {
        const td = r.querySelector('td.tdline');
        const name = nameOf(td);
        return {
          ph: placeholder(td), name,
          price: (r.querySelector('[id^="txtPrecio"]') || {}).textContent || '',
          perKilo: (r.querySelector('.precio_ud') || {}).textContent || ''
        };
      });
  }

  // Order detail ("Ver"): amount = quantity × price, so divide it
  function orderItems() {
    return [...document.querySelectorAll('table.tblista tr')]
      .filter(r => r.querySelector('td.campodes') && !r.querySelector('.mz-thumb'))
      .map(r => {
        const td = r.querySelector('td.campodes');
        const name = nameOf(td);
        const qtyTxt = ((r.querySelector('[id^="txtCantidad"]') || {}).textContent || '').trim();
        const total = parseFloat(((r.querySelector('[id^="txtPrecio"]') || {}).textContent || '').replace(/\./g, '').replace(',', '.'));
        const q = parseFloat((qtyTxt.match(/[\d.,]+/) || ['1'])[0].replace(',', '.')) || 1;
        const isKg = /kg|gr/i.test(qtyTxt);
        return {
          ph: placeholder(td), name,
          price: !isKg && total ? fmt(total / q) : '',
          perKilo: isKg && total ? fmt(total / (/gr/i.test(qtyTxt) ? q / 1000 : q)) : ''
        };
      });
  }

  // Basket (ticket): the full name is in the title; the amount is quantity × price
  function ticketItems() {
    return [...document.querySelectorAll('#tblTicket tr')]
      .filter(r => r.querySelector('td.alto10 p[title]') && !r.querySelector('.mz-thumb'))
      .map(r => {
        const td = r.querySelector('td.alto10');
        const name = td.querySelector('p[title]').title.trim();
        const q = parseFloat(((r.querySelector('span[id$="Cant"]') || {}).textContent || '1').replace(',', '.')) || 1;
        // innerText: the span contains a <script> and textContent would include its code
        const priceEl = r.querySelector('span[id$="PTot"]') || r.querySelector('td.celda211');
        const total = parseFloat(((priceEl || {}).innerText || '').trim().replace(/\./g, '').replace(',', '.'));
        return { ph: placeholder(td), name, price: total ? fmt(total / q) : '', perKilo: '' };
      });
  }

  // Sets (or clears) a thumbnail's photo
  function setPhoto(ph, url) {
    ph.classList.remove('mz-thumb-loading', 'mz-thumb-empty');
    ph.querySelectorAll('img').forEach(i => i.remove());
    if (url) {
      const img = ph.ownerDocument.createElement('img');
      img.src = thumb(url);
      img.alt = '';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => { img.remove(); ph.classList.add('mz-thumb-empty'); };
      ph.appendChild(img);
    } else {
      ph.classList.add('mz-thumb-empty');
    }
    ph.title = url ? 'Cambiar foto' : 'Sin foto: pulsa para elegirla';
  }

  function addPhotos() {
    if (!state.photos) return;
    const items = [...listingItems(), ...orderItems(), ...ticketItems()];
    if (!items.length) return;
    for (const it of items) it.ph._mz = { name: it.name, price: it.price, perKilo: it.perKilo };

    chrome.runtime.sendMessage(
      { type: 'photos', items: items.map(({ name, price, perKilo }) => ({ name, price, perKilo })) },
      res => {
        res = res || {};
        for (const it of items) setPhoto(it.ph, res[it.name]);
      }
    );
  }

  // ---------- Manual photo picker ----------
  // Clicking a thumbnail opens a panel with the closest catalogue products and a
  // search field. The choice is stored and overrides automatic matching.
  const keyOf = name => String(name || '').replace(/\s+/g, ' ').trim().toUpperCase();
  const euro = v => (v ? String(v).replace('.', ',') + ' €' : '');

  function pickerDoc() {
    // In narrow panels (the basket) it opens in the centre panel, which has room
    if (document.documentElement.clientWidth >= 480) return document;
    try {
      const m = window.top.frames.mainFrame;
      if (m && m.document && m.document.body) return m.document;
    } catch (e) { /* no access: open here */ }
    return document;
  }

  function openPicker(ph) {
    const info = ph._mz;
    if (!info) return;
    const d = pickerDoc();
    d.querySelectorAll('.mz-picker-backdrop').forEach(e => e.remove());

    const el = (tag, cls, text) => {
      const e = d.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    };
    const back = el('div', 'mz-picker-backdrop');
    const box = el('div', 'mz-picker');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Elegir foto del producto');
    const head = el('div', 'mz-picker-head');
    head.append(el('strong', null, 'Elige la foto'));
    const close = el('button', 'mz-picker-x', '×');
    close.type = 'button';
    close.title = 'Cerrar';
    head.append(close);
    const sub = el('div', 'mz-picker-sub', info.name.toLowerCase());
    const search = el('input', 'mz-picker-search');
    search.type = 'search';
    search.placeholder = 'Buscar en el catálogo (p. ej. "pechuga pollo")';
    const grid = el('div', 'mz-picker-grid');
    const msg = el('div', 'mz-picker-msg', 'Buscando parecidos…');
    const foot = el('div', 'mz-picker-foot');
    const none = el('button', 'mz-picker-btn', 'Sin foto');
    const auto = el('button', 'mz-picker-btn', 'Volver a automática');
    none.type = auto.type = 'button';
    foot.append(none, auto);
    box.append(head, sub, search, msg, grid, foot);
    back.append(box);
    d.body.append(back);
    search.focus();

    const done = () => back.remove();
    const choose = url => {
      chrome.runtime.sendMessage({ type: 'setManual', name: info.name, url }, () => {
        if (url === undefined) {
          // automatic: recompute
          chrome.runtime.sendMessage({ type: 'photos', items: [info] }, r => setPhoto(ph, (r || {})[info.name]));
        } else {
          setPhoto(ph, url);
        }
      });
      done();
    };

    const render = list => {
      grid.textContent = '';
      msg.textContent = list && list.length ? '' : 'No hay resultados. Prueba con otras palabras.';
      for (const c of list || []) {
        const b = el('button', 'mz-picker-item');
        b.type = 'button';
        const im = el('img');
        im.src = `${c.t}?fit=crop&w=200&h=200&auto=format`;
        im.alt = '';
        im.referrerPolicy = 'no-referrer';
        b.append(im, el('span', 'mz-picker-name', c.n), el('span', 'mz-picker-price', euro(c.u)));
        b.addEventListener('click', () => choose(c.t));
        grid.append(b);
      }
    };

    chrome.runtime.sendMessage({ type: 'candidates', name: info.name, price: info.price, perKilo: info.perKilo }, render);
    let t;
    search.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const q = search.value.trim();
        if (q.length < 2) {
          chrome.runtime.sendMessage({ type: 'candidates', name: info.name, price: info.price, perKilo: info.perKilo }, render);
        } else {
          msg.textContent = 'Buscando…';
          chrome.runtime.sendMessage({ type: 'search', q }, render);
        }
      }, 200);
    });
    close.addEventListener('click', done);
    none.addEventListener('click', () => choose(''));
    auto.addEventListener('click', () => choose(undefined));
    back.addEventListener('click', e => { if (e.target === back) done(); });
    back.addEventListener('keydown', e => { if (e.key === 'Escape') done(); });
  }

  document.addEventListener('click', e => {
    const ph = e.target.closest && e.target.closest('.mz-thumb');
    if (!ph || !state.enabled || !state.photos || !ph._mz) return;
    e.preventDefault();
    e.stopPropagation();
    openPicker(ph);
  }, true);

  // A hand-picked photo also applies in the other open panels
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local' || !c.manualPhotos) return;
    const m = c.manualPhotos.newValue || {};
    document.querySelectorAll('.mz-thumb').forEach(ph => {
      if (!ph._mz) return;
      const v = m[keyOf(ph._mz.name)];
      if (v !== undefined) setPhoto(ph, v);
    });
  });

  // ---------- Product sheet (detall_producte.php) ----------
  // In a listing, "Ver ficha" opens the sheet in a dialog over the panel instead of a new
  // window. Ctrl/Cmd/Shift/middle click still open it in a new window as before.
  const SHEET_LINK = 'a[href*="detall_producte.php"]';
  const isEmbeddedSheet = (() => {
    try { return !!(window.frameElement && window.frameElement.classList.contains('mz-sheet-frame')); } catch (e) { return false; }
  })();
  if (isEmbeddedSheet) root.classList.add('mz-embedded');

  function openSheet(link) {
    const d = document;
    d.querySelectorAll('.mz-sheet-backdrop').forEach(e => e.remove());
    const el = (tag, cls, text) => {
      const e = d.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    };
    const row = link.closest('tr');
    const ph = row && row.querySelector('.mz-thumb');
    const photo = ph && ph.querySelector('img') ? ph.querySelector('img').src.split('?')[0] : '';
    const name = ph && ph._mz ? ph._mz.name : '';

    const back = el('div', 'mz-sheet-backdrop');
    const box = el('div', 'mz-sheet');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Ficha del producto');
    const head = el('div', 'mz-sheet-head');
    head.append(el('strong', 'mz-sheet-title', name ? name.toLowerCase() : 'Ficha del producto'));
    const ext = el('a', 'mz-sheet-ext', 'Abrir en ventana');
    ext.href = link.href;
    ext.target = '_blank';
    ext.rel = 'noopener';
    const close = el('button', 'mz-sheet-x', '×');
    close.type = 'button';
    close.title = 'Cerrar';
    head.append(ext, close);
    const frame = el('iframe', 'mz-sheet-frame');
    frame.title = 'Ficha del producto';
    // The photo found in the listing travels in the hash (the server never sees it)
    frame.src = link.href + (photo ? '#mzphoto=' + encodeURIComponent(photo) : '');
    box.append(head, frame);
    back.append(box);
    d.body.append(back);
    close.focus();

    const done = () => { back.remove(); d.removeEventListener('keydown', onKey, true); link.focus(); };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); done(); } };
    d.addEventListener('keydown', onKey, true);
    close.addEventListener('click', done);
    back.addEventListener('click', e => { if (e.target === back) done(); });
    // Esc inside the sheet (iframe) also closes it
    frame.addEventListener('load', () => {
      try { frame.contentWindow.addEventListener('keydown', onKey, true); } catch (e) { /* no access */ }
    });
  }

  document.addEventListener('click', e => {
    const link = e.target.closest && e.target.closest(SHEET_LINK);
    if (!link || !state.enabled || isEmbeddedSheet) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (!document.querySelector('table.tablaproductos')) return; // only from product listings
    e.preventDefault();
    e.stopPropagation();
    openSheet(link);
  }, true);

  // Photo at the top of the sheet: the one from the listing (hash) or a lookup by name
  function addSheetPhoto() {
    const body = document.querySelector('.cuerpo.detall .contenido');
    if (!body || body.querySelector('.mz-sheet-photo') || !state.photos) return;
    const fig = document.createElement('div');
    fig.className = 'mz-sheet-photo mz-thumb-loading';
    body.prepend(fig);
    const show = url => {
      fig.classList.remove('mz-thumb-loading');
      if (!url) { fig.remove(); return; }
      const img = document.createElement('img');
      img.src = `${url}?fit=crop&w=600&h=600&auto=format`;
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => fig.remove();
      fig.append(img);
    };
    const m = location.hash.match(/mzphoto=([^&]+)/);
    if (m) { show(decodeURIComponent(m[1])); return; }
    const desc = [...body.querySelectorAll('.inter')].find(e => /Descripci/i.test(e.textContent));
    const name = desc ? desc.textContent.replace(/^\s*Descripci[oó]n producto:\s*/i, '').replace(/\s+/g, ' ').trim() : '';
    if (!name) { show(''); return; }
    chrome.runtime.sendMessage({ type: 'photos', items: [{ name, price: '', perKilo: '' }] }, res => show((res || {})[name]));
  }

  // ---------- Long name notes moved to a secondary line ----------
  const NOTE_RE = /\s*(\(PESO APROXIMADO[^)]*\)|\(IMPORTE SEGUN PESO\)|\*{3}[^*]+\*{3})/gi;

  function tidyNames() {
    for (const td of document.querySelectorAll('table.tablaproductos td.tdline, table.tblista td.campodes')) {
      if (td.dataset.mzTidy) continue;
      td.dataset.mzTidy = '1';
      const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const tn of nodes) {
        const txt = tn.nodeValue;
        NOTE_RE.lastIndex = 0;
        if (!NOTE_RE.test(txt)) continue;
        const notes = txt.match(NOTE_RE).map(s => s.trim().replace(/^\*+|\*+$/g, ''));
        tn.nodeValue = txt.replace(NOTE_RE, ' ').replace(/\s+,/g, ',').replace(/\s+$/, '');
        for (const n of notes) {
          const s = document.createElement('span');
          s.className = 'mz-note';
          s.textContent = n;
          tn.parentNode.insertBefore(s, tn.nextSibling);
        }
      }
    }
  }

  // ---------- State ----------
  function isDark() {
    return state.scheme === 'dark' || (state.scheme !== 'light' && darkQuery.matches);
  }

  function apply() {
    root.classList.toggle('mz-on', state.enabled);
    root.classList.toggle('mz-dark', state.enabled && isDark());
    root.classList.toggle('mz-photos', state.enabled && state.photos);
    applyLayout();
    applySearchLayout();
    if (document.readyState === 'loading') return;
    applySearchHints();
    if (state.enabled) tidyNames();
    if (state.enabled && state.photos) { addPhotos(); addSheetPhoto(); }
  }

  // Avoids a flash before the state is read
  root.classList.add('mz-on', 'mz-photos');
  root.classList.toggle('mz-dark', isDark());
  darkQuery.addEventListener('change', () => { if (state.scheme === 'auto') apply(); });

  // New-store typeface (Open Sans). Falls back to the system font if it fails to load.
  function addFont() {
    if (document.getElementById('mz-font') || !document.head) return;
    const l = document.createElement('link');
    l.id = 'mz-font';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap';
    document.head.appendChild(l);
  }
  document.addEventListener('DOMContentLoaded', addFont);
  chrome.storage.local.get({ enabled: true, photos: true, scheme: 'auto' }, s => {
    Object.assign(state, s);
    apply();
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local') return;
    if ('enabled' in c) state.enabled = c.enabled.newValue;
    if ('photos' in c) state.photos = c.photos.newValue;
    if ('scheme' in c) state.scheme = c.scheme.newValue || 'auto';
    if ('enabled' in c || 'photos' in c || 'scheme' in c) apply();
  });

  document.addEventListener('DOMContentLoaded', () => {
    apply();
    // The basket and some listings update without reloading: re-apply to new nodes.
    let t;
    new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!state.enabled) return;
        tidyNames();
        if (state.photos) addPhotos();
      }, 300);
    }).observe(document.body, { childList: true, subtree: true });
  });
  {
    // Window resized: top-document frames, search frame height (in buscador.php)
    // and a placeholder that fits (in topbuscador.php)
    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { applyLayout(); applySearchLayout(); applySearchHints(); }, 120);
    });
    // Open Sans changes the text width once loaded
    if (document.fonts) {
      document.fonts.ready.then(() => applySearchHints());
      document.fonts.addEventListener('loadingdone', () => applySearchHints());
    }
  }

  // Alt+M shortcut in any frame
  window.addEventListener('keydown', e => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyM') {
      e.preventDefault();
      chrome.storage.local.set({ enabled: !state.enabled });
    }
  }, true);
})();
