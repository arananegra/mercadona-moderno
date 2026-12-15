// Mercadona Moderno: se ejecuta en todos los frames de telecompra.
//  - Pone/quita las clases "mz-on" (tema) y "mz-photos" (fotos) en <html>.
//  - En el documento principal ajusta el tamaño de los frames según la ventana.
//  - En el listado de productos añade la foto de cada producto.

(() => {
  const root = document.documentElement;
  const isTop = window === window.top;
  const state = { enabled: true, photos: true };

  // ---------- Tamaño de los frames (responsive) ----------
  const originals = new Map();

  function layoutFor(w) {
    if (w < 700) return { left: 128, right: 176 };
    if (w < 900) return { left: 140, right: 200 };
    if (w < 1200) return { left: 170, right: 240 };
    if (w < 1600) return { left: 190, right: 290 };
    return { left: 210, right: 330 };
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
      // franja de enlaces legales (frame "linea") más baja si falta alto
      if (fs.querySelector(':scope > frame[name="linea"]')) fs.setAttribute('rows', `${window.innerHeight < 640 ? 24 : 34},*`);
      if (/^\d+,\*$/.test(v.cols || '')) fs.setAttribute('cols', `${l.left},*`);        // menú | resto
      if (/^\*,\d+$/.test(v.cols || '')) fs.setAttribute('cols', `*,${l.right}`);       // centro | cesta
      if (/^\d+,\*,\d+$/.test(v.rows || '')) {
        // franja del pedido más baja si falta alto; sin banner inferior
        const top = window.innerHeight < 720 ? 46 : v.rows.split(',')[0];
        fs.setAttribute('rows', `${top},*,0`);
      }
    });
  }

  // ---------- Fotos ----------
  const thumb = url => `${url}?fit=crop&w=360&h=360&auto=format`;

  // Nombre original del producto (sin nuestras notas ni miniatura)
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

  // Listado de productos: nombre + precio + precio/kg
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

  // Detalle de pedido ("Ver"): importe = cantidad × precio, así que lo dividimos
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

  // Cesta (ticket): el nombre completo está en el title; el importe es cantidad × precio
  function ticketItems() {
    return [...document.querySelectorAll('#tblTicket tr')]
      .filter(r => r.querySelector('td.alto10 p[title]') && !r.querySelector('.mz-thumb'))
      .map(r => {
        const td = r.querySelector('td.alto10');
        const name = td.querySelector('p[title]').title.trim();
        const q = parseFloat(((r.querySelector('span[id$="Cant"]') || {}).textContent || '1').replace(',', '.')) || 1;
        // innerText: el span lleva un <script> dentro y textContent incluiría su código
        const priceEl = r.querySelector('span[id$="PTot"]') || r.querySelector('td.celda211');
        const total = parseFloat(((priceEl || {}).innerText || '').trim().replace(/\./g, '').replace(',', '.'));
        return { ph: placeholder(td), name, price: total ? fmt(total / q) : '', perKilo: '' };
      });
  }

  // Pone (o quita) la foto de una miniatura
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

  // ---------- Selector manual de foto ----------
  // Pulsar una miniatura abre un panel con los productos más parecidos del catálogo
  // y un buscador. La elección se guarda y tiene prioridad sobre el emparejamiento automático.
  const keyOf = name => String(name || '').replace(/\s+/g, ' ').trim().toUpperCase();
  const euro = v => (v ? String(v).replace('.', ',') + ' €' : '');

  function pickerDoc() {
    // En paneles estrechos (la cesta) se abre en el panel central, que tiene sitio
    if (document.documentElement.clientWidth >= 480) return document;
    try {
      const m = window.top.frames.mainFrame;
      if (m && m.document && m.document.body) return m.document;
    } catch (e) { /* sin acceso: se abre aquí */ }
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
          // automática: se vuelve a calcular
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

  // Una foto elegida a mano se aplica también en los demás paneles abiertos
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local' || !c.manualPhotos) return;
    const m = c.manualPhotos.newValue || {};
    document.querySelectorAll('.mz-thumb').forEach(ph => {
      if (!ph._mz) return;
      const v = m[keyOf(ph._mz.name)];
      if (v !== undefined) setPhoto(ph, v);
    });
  });

  // ---------- Notas largas del nombre a una línea secundaria ----------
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

  // ---------- Estado ----------
  function apply() {
    root.classList.toggle('mz-on', state.enabled);
    root.classList.toggle('mz-photos', state.enabled && state.photos);
    applyLayout();
    if (document.readyState === 'loading') return;
    if (state.enabled) tidyNames();
    if (state.enabled && state.photos) addPhotos();
  }

  root.classList.add('mz-on', 'mz-photos'); // evita parpadeo antes de leer el estado

  // Tipografía de la tienda nueva (Open Sans). Si no carga, se usa la del sistema.
  function addFont() {
    if (document.getElementById('mz-font') || !document.head) return;
    const l = document.createElement('link');
    l.id = 'mz-font';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap';
    document.head.appendChild(l);
  }
  document.addEventListener('DOMContentLoaded', addFont);
  chrome.storage.local.get({ enabled: true, photos: true }, s => {
    Object.assign(state, s);
    apply();
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local') return;
    if ('enabled' in c) state.enabled = c.enabled.newValue;
    if ('photos' in c) state.photos = c.photos.newValue;
    if ('enabled' in c || 'photos' in c) apply();
  });

  document.addEventListener('DOMContentLoaded', () => {
    apply();
    // La cesta y algunos listados se actualizan sin recargar: reaplicamos a lo nuevo.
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
  if (isTop) {
    let t;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(applyLayout, 120); });
  }

  // Atajo Alt+M en cualquier frame
  window.addEventListener('keydown', e => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyM') {
      e.preventDefault();
      chrome.storage.local.set({ enabled: !state.enabled });
    }
  }, true);
})();
