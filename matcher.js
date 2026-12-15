// Matches a telecompra product against the public tienda.mercadona.es catalog.
//
// Levels (most to least confident):
//   1. Similar name + same unit price
//   2. Similar name + same price per kilo/litre or same size
//   3. Near-identical name and no close rival (fruit, veg, loose meat:
//      price varies by region, but the name doesn't)
// If nothing fits, returns null: no photo beats a wrong one.
// mzCandidates() returns the closest ones so the user can pick manually.

(function (g) {
  const STOP = new Set((
    'de del la el los las y con sin en para al a por u ud uds g gr kg ml l cl ' +
    'paquete bandeja brick botella lata tarrina bolsa caja frasco tarro pack garrafa malla ' +
    'aprox peso aproximado unidad unidades envasado varios fresco vacio cortado raza ' +
    'venta granel importe segun'
  ).split(' '));

  // Words that turn a product into a different one (café ≠ café descafeinado)
  const MODS = new Set(['desca', 'integ', 'desna', 'semid', 'enter', 'light', 'zero', 'ecolo',
    'pican', 'lacto', 'glute', 'semic', 'ahuma', 'bio']);

  const norm = s => (s || '').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9%]+/g, ' ').trim();
  const stem = w => (w.length > 4 ? w.slice(0, 5) : w);   // congelado ≈ congelada, limon ≈ limones
  const toks = s => norm(s).split(' ').filter(w => w && !STOP.has(w) && !/^\d+$/.test(w)).map(stem);

  // Number from a price string. "1 Kg: 5,60 Euros" -> 5.60 (whatever follows the colon)
  const num = s => {
    let t = String(s || '');
    if (t.includes(':')) t = t.slice(t.lastIndexOf(':') + 1);
    const m = t.replace(/\./g, '').match(/(\d+(?:,\d+)?)/);
    return m ? parseFloat(m[1].replace(',', '.')) : null;
  };

  // Last size found ("2 U - 250 G" -> 250), in g or ml
  function sizeOf(txt) {
    const t = norm(txt);
    let m, best = null;
    const re = /(\d+(?:[ .]\d+)?)\s*(kg|g|gr|l|ml|cl)\b/g;
    while ((m = re.exec(t))) {
      best = parseFloat(m[1].replace(' ', '.')) * ({ kg: 1000, g: 1, gr: 1, l: 1000, ml: 1, cl: 10 }[m[2]]);
    }
    return best;
  }

  function prep(index) {
    if (index.__prepped) return index;
    for (const p of index) {
      p._t = new Set(toks(p.n));
      p._s = p.s ? p.s * 1000 : null;
    }
    Object.defineProperty(index, '__prepped', { value: true });
    return index;
  }

  // Splits "DESCRIPTION (A, B), BRAND, FORMAT" without breaking on commas inside parentheses
  function parse(name) {
    const flat = String(name || '').replace(/\(([^)]*)\)/g, (_, x) => '(' + x.replace(/,/g, ' ') + ')');
    const parts = flat.split(',');
    const desc = toks(parts[0]);
    const brand = parts.length > 1 ? toks(parts[1]) : [];
    return {
      desc,
      want: new Set([...desc, ...brand.filter(b => b !== 'hacen')]),
      size: sizeOf(parts.slice(2).join(' ') || flat)
    };
  }

  function scoreAll(index, name, price, perKilo) {
    prep(index);
    const { desc, want, size } = parse(name);
    if (!want.size) return [];
    const pr = num(price), pk = num(perKilo);
    const out = [];
    for (const p of index) {
      let hit = 0;
      for (const w of want) if (p._t.has(w)) hit++;
      if (!hit) continue;
      let clash = false;
      for (const m of MODS) if (want.has(m) !== p._t.has(m)) { clash = true; break; }
      // cover: fraction of the store's (short) name that appears in ours
      let pHit = 0;
      for (const t of p._t) if (want.has(t)) pHit++;
      const cover = pHit / p._t.size;
      let text = (2 * hit) / (want.size + p._t.size);
      text += desc[0] && p._t.has(desc[0]) ? 0.15 : -0.15;
      const priceOk = pr != null && Math.abs(parseFloat(p.u) - pr) < 0.005;
      const kiloOk = pk != null && Math.abs(parseFloat(p.b) - pk) <= Math.max(0.02, pk * 0.003);
      const sizeOk = !!(size && p._s && Math.abs(p._s - size) / size < 0.05);
      const ev = (priceOk ? 0.4 : 0) + (kiloOk ? 0.3 : 0) + (sizeOk ? 0.2 : 0);
      out.push({ p, text, ev, cover, clash, score: text + ev + (cover >= 0.99 ? 0.1 : 0) });
    }
    out.sort((a, b) => b.score - a.score);
    return out;
  }

  function match(index, name, price, perKilo) {
    const all = scoreAll(index, name, price, perKilo).filter(c => !c.clash);
    if (!all.length) return null;
    const best = all[0], second = all[1];
    const ok =
      (best.text >= 0.5 && best.ev >= 0.4) ||                 // name + price (or kilo + size)
      (best.text >= 0.7 && best.ev >= 0.3) ||                 // name + price per kilo
      (best.text >= 0.8 && best.ev >= 0.2) ||                 // very similar name + size
      (best.text >= 1.0 && (!second || best.score - second.score >= 0.25)) || // near-identical name, no rival
      (best.cover >= 0.99 && best.p._t.size >= 2 && best.ev >= 0.4);  // whole store name is in ours + price
    return ok ? { t: best.p.t, n: best.p.n, score: best.score } : null;
  }

  // For the manual picker: the N closest (even below the threshold)
  function candidates(index, name, price, perKilo, n = 8) {
    return scoreAll(index, name, price, perKilo).slice(0, n)
      .map(c => ({ t: c.p.t, n: c.p.n, u: c.p.u, b: c.p.b }));
  }

  // Free-text search (for the picker's search box)
  function search(index, q, n = 12) {
    prep(index);
    const want = toks(q);
    if (!want.length) return [];
    return index
      .map(p => ({ p, hit: want.filter(w => p._t.has(w) || [...p._t].some(t => t.startsWith(w))).length }))
      .filter(x => x.hit === want.length)
      .sort((a, b) => a.p._t.size - b.p._t.size)
      .slice(0, n)
      .map(x => ({ t: x.p.t, n: x.p.n, u: x.p.u, b: x.p.b }));
  }

  g.mzMatch = match;
  g.mzCandidates = candidates;
  g.mzSearch = search;
  g.mzNum = num;
})(typeof self !== 'undefined' ? self : this);
