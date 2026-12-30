/* Parts: switches, keycaps, stabs and extras, each on its own. The base list comes from data.js.
   Spare counts, prices, notes and parts added on the site come from PRICES.parts(). */
const PARTS = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const KINDS = { switches: 'Switches', keycaps: 'Keycaps', stabs: 'Stabs', extras: 'Extras' };
  const ONE = { switches: 'Switch', keycaps: 'Keycaps', stabs: 'Stabs', extras: 'Extra' };
  const QTY = { switches: 'Loose spares', keycaps: 'Spare sets', stabs: 'Spare sets', extras: 'How many' };
  const UNIT = { switches: 'spare', keycaps: 'spare', stabs: 'spare', extras: 'owned' };
  const FITS = [['TKL', 87], ['75%', 81], ['65%', 67], ['60%', 61]];
  const kind = w => w.silent ? `Silent ${w.type.toLowerCase()}` : w.type;
  const feel = w => [kind(w), w.act && `${w.act} g to press`, w.bottom && `${w.bottom} g at the bottom`, w.travel && `${Number.isInteger(w.travel) ? w.travel + '.0' : w.travel} mm travel`].filter(Boolean).join(', ');
  const board = id => BUILDS.find(b => b.id === id);

  /* ---------- the list ---------- */
  const uses = f => BUILDS.filter(f).map(b => b.id);
  const base = [
    ...Object.entries(SWITCHES).map(([k, w]) => ({ id: 'sw:' + k, kind: 'switches', name: k === 'Mad60HE stock' || k.startsWith(w.maker) ? k : `${w.maker} ${k}`, type: w.type, w, line: feel(w), brief: [kind(w), (w.bottom || w.act) && `${w.bottom || w.act} g`, w.travel && `${w.travel} mm`].filter(Boolean).join(', '), about: w.note, shop: w.shop, alex: w.alex, photo: w.photo, qty: SUPPLY.find(s => s.sw === k)?.qty || 0, free: w.free, on: uses(b => b.switches.some(s => s.sw === k)) })),
    ...Object.entries(KEYCAPS).map(([k, c]) => ({ id: 'kc:' + k, kind: 'keycaps', name: c.name || k, about: c.note, shop: c.shop, photo: c.photo, caps: c.caps, qty: 0, on: uses(b => b.keycaps === k || b.mix?.includes(k)), free: k === 'Stock' || c.stock })),
    ...Object.entries(STABS).map(([k, s]) => ({ id: 'st:' + k, kind: 'stabs', name: s.name, type: s.type, line: s.type, about: s.note, shop: s.shop, alex: s.alex, photo: s.photo, qty: 0, on: uses(b => b.stab === k), free: s.free || k === 'stock' }))
  ];
  // status and sold come from the site too. here: still owned, so it counts in totals. left: it went away with a board that was sold.
  const placed = p => {
    const live = p.on.filter(id => PRICES.have(PRICES.status(id))), left = p.on.length > 0 && !live.length && !p.qty && PRICES.have(p.status || 'own');
    return { ...p, live, left, here: !left && PRICES.have(p.status || 'own') };
  };
  // What was typed on the site sits on top of the base list.
  function all() {
    const own = PRICES.parts();
    const known = base.map(p => { const o = own[p.id]; return o ? { ...p, ...(o.qty != null ? { qty: o.qty } : {}), price: o.price, note: o.note, when: o.when, status: o.status, sold: o.sold, photo: o.photo ? { src: o.photo } : p.photo } : p; });
    const added = Object.entries(own).filter(([k, o]) => k.startsWith('c:') && !o.gone && KINDS[o.kind]).map(([id, o]) => ({ id, own: true, kind: o.kind, name: o.name, maker: o.maker, type: o.type, line: [o.maker, o.type].filter(Boolean).join(', '), note: o.note, photo: o.photo ? { src: o.photo, by: /apos-audio/.test(o.photo) ? 'Apos' : '' } : null, qty: o.qty || 0, price: o.price, when: o.when, status: o.status, sold: o.sold, on: (o.on || []).filter(board) }));
    return [...known, ...added].map(placed);
  }
  const get = id => all().find(p => p.id === id);
  const spare = id => get(id)?.qty || 0;

  /* ---------- pictures ---------- */
  const STEM = { Linear: '#d4574b', Tactile: '#b9803f', 'Hall effect': '#5b93cf', 'Electro-capacitive': '#b9a6d6' };
  function icon(k, tint) {
    const s = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
    return `<svg viewBox="0 0 48 48" aria-hidden="true">${{
      switches: `<rect x="6" y="6" width="36" height="36" rx="4" fill="currentColor" opacity=".28"/><rect x="11" y="11" width="26" height="26" rx="3" fill="currentColor" opacity=".38"/><path d="M21 15h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="${esc(tint || '#dfe6d6')}"/>`,
      keycaps: `<path d="M13 8h22l7 32H6z" fill="${esc(tint || 'currentColor')}" opacity=".45"/><path d="M13 8h22l7 32H6zM16 14h16l3 17H13z" ${s}/>`,
      stabs: `<path d="M9 22v14h30V22" ${s}/><rect x="4" y="8" width="10" height="17" rx="2" ${s}/><rect x="34" y="8" width="10" height="17" rx="2" ${s}/>`,
      extras: `<path d="M24 6l17 9v18l-17 9-17-9V15zM7 15l17 9 17-9M24 24v18" ${s}/>` }[k] || ''}</svg>`;
  }
  const tint = p => p.kind === 'switches' ? STEM[p.type] || (/tactile/i.test(p.type || '') ? STEM.Tactile : /linear/i.test(p.type || '') ? STEM.Linear : '') : p.caps?.[0] || '';
  const pic = p => `<span class="pic">${p.photo?.src ? `<img src="${esc(p.photo.src)}" alt="" data-p="${p.kind}" data-t="${esc(tint(p))}" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : icon(p.kind, tint(p))}</span>`;

  /* ---------- the Parts tab ---------- */
  let now = 'switches';
  let ui = {}; try { ui = JSON.parse(localStorage.getItem('kb-parts-ui')) || {}; } catch (e) {}
  const view = () => ui['view-' + now] || (now === 'keycaps' ? 'grid' : 'list');
  const remember = () => { ui.show = $('pf-show').value; ui.sort = $('pf-sort').value; try { localStorage.setItem('kb-parts-ui', JSON.stringify(ui)); } catch (e) {} };
  if (ui.show) $('pf-show').value = ui.show; if (ui.sort) $('pf-sort').value = ui.sort;
  const names = p => p.live.map(id => board(id).board).join(', ');
  const fit = p => p.kind === 'switches' && FITS.find(f => p.qty >= f[1]);
  const force = p => p.w?.bottom || p.w?.act || 0;
  function draw() {
    const mineOnly = PRICES.owner(); for (const o of $('pf-show').options) if (['want', 'sold'].includes(o.value)) { o.hidden = o.disabled = !all().some(p => p.status === o.value); if (o.hidden && o.selected) $('pf-show').value = ''; }
    for (const o of $('pf-show').options) if (['mine', 'noprice'].includes(o.value)) { o.hidden = o.disabled = !mineOnly; if (!mineOnly && o.selected) $('pf-show').value = ''; }
    const list = all().filter(p => !p.left), here = list.filter(p => p.kind === now), sw = now === 'switches';
    $('pt-kinds').innerHTML = Object.entries(KINDS).map(([k, n]) => `<button type="button" data-kind="${k}" aria-pressed="${k === now}"><b>${list.filter(p => p.kind === k && p.here).length}</b>${n}</button>`).join('');
    const types = [...new Set(here.map(p => p.type).filter(Boolean)), ...(here.some(p => p.w?.silent) ? ['Silent'] : [])], was = $('pf-type').value;
    $('pf-type').innerHTML = '<option value="">Any type</option>' + types.map(t => `<option>${esc(t)}</option>`).join(''); $('pf-type').value = types.includes(was) ? was : ''; $('pf-type').hidden = types.length < 2;
    for (const o of $('pf-sort').options) if (['light', 'heavy'].includes(o.value)) { o.hidden = o.disabled = !sw; if (!sw && o.selected) $('pf-sort').value = 'name'; }
    const q = $('pt-q').value.toLowerCase().split(/\s+/).filter(Boolean), t = $('pf-type').value, show = $('pf-show').value, cost = p => PRICES.cost(p);
    const hit = here.filter(p => (!t || (t === 'Silent' ? p.w?.silent : p.type === t)) && (show === 'sold' ? p.status === 'sold' : p.status !== 'sold') && ({ board: p.live.length, off: p.here && !p.live.length, spare: p.qty && p.here, mine: p.own, noprice: !p.price && !p.free, sale: p.status === 'sale', want: p.status === 'want' }[show] ?? true) && q.every(w => [p.name, p.line, p.note, p.about, names(p)].join(' ').toLowerCase().includes(w)));
    hit.sort({ name: () => 0, spare: (a, b) => b.qty - a.qty, price: (a, b) => cost(b) - cost(a), light: (a, b) => (force(a) || 999) - (force(b) || 999), heavy: (a, b) => force(b) - force(a) }[$('pf-sort').value]);
    if ($('pf-sort').value === 'name') hit.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const picked = [$('pf-show').value, $('pf-type').value].filter(Boolean).length; $('pf-btn').textContent = picked ? `Filter (${picked})` : 'Filter';
    for (const b of $('pf-view').children) b.setAttribute('aria-pressed', b.dataset.v === view());
    const kept = here.filter(p => p.here), loose = kept.reduce((n, p) => n + p.qty, 0), paid = kept.reduce((n, p) => n + cost(p), 0), shown = here.filter(p => p.status !== 'sold').length;
    $('pt-count').textContent = [hit.length === shown || show === 'sold' ? '' : `${hit.length} of ${shown} shown.`, loose && now !== 'extras' ? `${loose} ${sw ? 'loose switches' : 'spare sets'}.` : '', paid ? `${PRICES.rp(paid)} spent.` : ''].filter(Boolean).join(' ');
    const on = p => p.live.length ? `<small>On ${esc(names(p))}</small>` : '', paidT = p => (p.price ? `<small><em>${p.price.amount ? 'Paid ' : ''}${esc(PRICES.money(p.price))}</em></small>` : typeof p.free === 'string' ? `<small><em>${esc(p.free)}</em></small>` : '') + (p.shop ? `<small${p.price || p.free ? ' class="lp"' : ''}>${esc(shop(p))}</small>` : ''), fits = p => fit(p) ? `<small><em>Enough for a ${fit(p)[0]}</em></small>` : '';
    const tag = p => p.status && p.status !== 'own' ? `<small class="tag ${p.status}">${PRICES.STATUS[p.status]}${p.sold?.net ? ` for ${PRICES.rp(p.sold.net)}` : ''}</small>` : '';
    const text = p => `<strong>${esc(p.name)}</strong>${tag(p)}${p.brief || p.line ? `<small>${esc(p.brief || p.line)}</small>` : ''}${on(p)}${fits(p)}${paidT(p)}`;
    const own = p => p.qty ? `<button type="button" class="own" data-part="${esc(p.id)}" aria-label="${p.qty} ${UNIT[p.kind]}. Open">×${p.qty}</button>` : '', plus = p => !mineOnly ? '' : `<button type="button" class="plus" data-inc="${esc(p.id)}" aria-label="Add one ${esc(p.name)}">+</button>`;
    $('pt-list').innerHTML = !hit.length ? `<div class="none"><p>${here.length ? 'Nothing matches that.' : mineOnly ? 'No extras yet. Add lube, tools, artisans, stands or plates.' : 'Nothing here yet.'}</p>${here.length ? '<button type="button" class="btn" data-clear>Show all</button>' : mineOnly ? '<button type="button" class="btn" data-new>New part</button>' : ''}</div>`
      : view() === 'grid' ? `<div class="cards">${hit.map(p => `<div class="pcard"><button type="button" class="open" data-part="${esc(p.id)}">${pic(p)}${text(p)}</button><div class="do">${own(p)}${plus(p)}</div></div>`).join('')}</div>`
      : `<ul class="rows">${hit.map(p => `<li class="prow" ${p.qty && mineOnly ? `data-swipe="${esc(p.id)}"` : ''}><button type="button" class="open" data-part="${esc(p.id)}">${pic(p)}<span>${text(p)}</span></button>${own(p)}${plus(p)}</li>`).join('')}</ul>`;
  }
  const show = k => { now = k; draw(); };
  $('pt-q').oninput = $('pf-type').onchange = draw;
  $('pf-show').onchange = $('pf-sort').onchange = () => { remember(); draw(); };
  $('pf-btn').onclick = () => { const on = $('pf-panel').hidden; $('pf-panel').hidden = !on; $('pf-btn').setAttribute('aria-expanded', on); };
  $('pf-view').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { ui['view-' + now] = b.dataset.v; remember(); draw(); } };
  $('pt-kinds').onclick = e => { const b = e.target.closest('[data-kind]'); if (b) { history.replaceState(null, '', '#' + b.dataset.kind); show(b.dataset.kind); } };
  $('pt-list').onclick = e => {
    if (e.target.closest('[data-clear]')) { $('pt-q').value = $('pf-show').value = $('pf-type').value = ''; remember(); draw(); }
    const inc = e.target.closest('[data-inc]'); if (inc) add(inc.dataset.inc, 1);
  };

  /* ---------- quick changes: +, swipe left, undo ---------- */
  let burst = null;
  function add(id, by) {
    const p = get(id); if (!PRICES.owner() || !p || p.qty + by < 0) return;
    // Quick taps on one part share one undo.
    if (!burst || burst.id !== id || Date.now() - burst.t > 7000) burst = { id, was: PRICES.parts()[id], from: p.qty };
    burst.t = Date.now();
    if (!PRICES.savePart(id, { ...PRICES.parts()[id], qty: p.qty + by })) return PRICES.toast('This browser blocked saving');
    const { was, from } = burst;
    PRICES.toast(`${p.name}: ${from} → ${p.qty + by} ${UNIT[p.kind]}`, () => { burst = null; PRICES.savePart(id, was || {}); });
    [...document.querySelectorAll('[data-inc]')].find(b => b.dataset.inc === id)?.focus({ preventScroll: true });
  }
  let row = null, x0, y0, dx, flat;
  const list = $('pt-list');
  list.addEventListener('touchstart', e => { row = e.target.closest('[data-swipe]'); if (row) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; flat = null; } }, { passive: true });
  list.addEventListener('touchmove', e => {
    if (!row) return; const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (flat === null && Math.abs(mx) + Math.abs(my) > 8) flat = Math.abs(mx) > Math.abs(my) * 1.3;
    if (!flat) return; dx = Math.max(-110, Math.min(0, mx)); row.style.setProperty('--sx', dx + 'px'); row.classList.toggle('swiping', dx < -10); row.classList.toggle('armed', dx < -70);
  }, { passive: true });
  const drop = go => { if (!row) return; const id = row.dataset.swipe; row.style.setProperty('--sx', '0px'); row.classList.remove('swiping', 'armed'); row = null; if (go) add(id, -1); };
  list.addEventListener('touchend', () => drop(dx < -70)); list.addEventListener('touchcancel', () => drop(false));

  /* ---------- floating + ---------- */
  const fab = on => { $('fab-menu').hidden = !on; $('fab').classList.toggle('open', on); $('fab-btn').setAttribute('aria-expanded', on); };
  $('fab-btn').onclick = () => { if (!$('v-wishlist').hidden) WISH.open(); else fab($('fab-menu').hidden); };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-new]')) open(null);
    if (e.target.closest('[data-pricelist]')) location.hash = 'prices';
    if (!e.target.closest('#fab-btn')) fab(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fab(false); });
  // On a phone the button moves out of the way while scrolling down, so it never sits on a price.
  let lastY = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) < 8) return; $('fab').classList.toggle('away', y > lastY && y > 80 && $('fab-menu').hidden); lastY = y; }, { passive: true });

  const asked = p => { const l = p.id && ASKED.list(p.id), g = p.id && ASKED.runs(p.id); return (l ? `<details class="fold asked"><summary>Shop prices<span>${ASKED.rows(p.id).length}</span></summary>${l}</details>` : '') + (g ? `<details class="fold asked"><summary>Group buy history<span>${RUNS[p.id].length}</span></summary>${g}</details>` : ''); };
  const shop = p => p.shop ? `List price ${p.shop}` : '';
  const hear = c => c ? `<button type="button" class="link hear" data-yt="${esc(c.yt || '')}" data-src="${esc(c.src || '')}" data-say="${esc(`Sound test by ${c.by}.${c.note ? ` ${c.note}.` : ''}`)}">Hear it</button><span>${esc([c.by, c.time].filter(Boolean).join(', '))}</span>` : '';
  const said = p => p.alex ? `<small class="says"><b>Alexotos</b> ${esc(p.alex.text)} <a href="${esc(p.alex.url)}" target="_blank" rel="noopener">Read it</a></small>` : '';
  /* ---------- on a build page ---------- */
  function onBoard(b) {
    const row = p => `<div class="stab">${pic(p)}<div><strong><button type="button" class="link" data-part="${esc(p.id)}">${esc(p.name)}</button></strong>${[p.line, p.about, p.note, shop(p)].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}${said(p)}</div></div>`;
    const here = all().filter(p => p.on.includes(b.id) && p.kind !== 'switches' || p.own && p.on.includes(b.id));
    const cap = p => `<div class="capset">${p.photo ? `<button type="button" class="open" data-part="${esc(p.id)}" aria-label="${esc(p.name)}"><span class="ph wide"><img src="${esc(p.photo.src)}" alt="${esc(p.name)}" data-p="keycaps" data-t="${esc(tint(p))}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span></button>` : ''}<strong><button type="button" class="link" data-part="${esc(p.id)}">${esc(p.name)}</button></strong>${[p.about, shop(p)].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}${p.photo?.by ? `<p class="src">Photo: ${esc(p.photo.by)}${p.photo.note ? `. ${esc(p.photo.note)}` : ''}.</p>` : ''}</div>`;
    const sec = (title, l, f) => l.length ? `<section><h2>${title}</h2>${l.map(f).join('')}</section>` : '';
    return (b.bare ? '<section><h2>Keycaps</h2><p class="tip">None on it right now.</p></section>' : '') + sec('Keycaps', here.filter(p => p.kind === 'keycaps' && !p.own), cap) + sec('Stabs', here.filter(p => p.kind === 'stabs'), row) + sec('Also on this board', here.filter(p => p.own && p.kind !== 'stabs'), row);
  }

  /* ---------- editor ---------- */
  let editing = null;
  const form = $('pt-form'), dlg = $('pt-dialog');
  // Visitors get the same window without the form.
  function look(p, top) {
    const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
    form.innerHTML = `${top}${p.w?.clip ? `<p class="clip">${hear(p.w.clip)}</p>` : ''}<dl class="facts">${row('On', p.on.map(x => `<a href="#${x}" data-shut>${esc(board(x).board)}</a>`).join(', '))}${row(QTY[p.kind], p.qty || '')}${row('Paid', p.price ? esc(PRICES.money(p.price)) : typeof p.free === 'string' ? esc(p.free) : p.free ? 'Came with the board.' : '')}${row('Got it', esc(PRICES.sayWhen(p.when)))}${row('Status', p.status ? PRICES.STATUS[p.status] : '')}${row('Note', esc(p.note))}</dl>${asked(p)}<div class="acts"><button type="button" class="btn" id="pt-cancel">Close</button></div>`;
    dlg.showModal(); dlg.scrollTop = 0;
  }
  function open(id) {
    const p = id ? get(id) : { own: true, kind: now, name: '', on: [], qty: now === 'extras' ? 1 : 0 }; if (!p) return;
    editing = p; const cr = p.price, own = p.own;
    const text = (k, label, v, ph = '', extra = '') => `<div class="field"><label for="pt-${k}">${label}</label><input id="pt-${k}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off" ${extra}></div>`;
    const credit = p.photo?.by ? `Photo: ${esc(p.photo.by)}${p.photo.note ? `. ${esc(p.photo.note)}` : ''}.` : '';
    $('pr-form').innerHTML = '';
    const top = id ? `<div class="pt-top">${p.photo?.src ? `<button type="button" class="zoom" data-zoom="${esc(credit)}" aria-label="See the photo full size">${pic(p)}</button>` : pic(p)}<div><h2 id="pt-title">${esc(p.name)}</h2>${[p.line, p.about, shop(p), credit].filter(Boolean).map((x, i, a) => `<p>${x === credit ? x : esc(x)}</p>`).join('')}</div></div>${said(p)}` : '<h2 id="pt-title">Add a part</h2><p class="hint">Anything you own. Only the name is needed.</p>';
    if (!PRICES.owner()) return id && look(p, top);
    form.innerHTML = `${top}${p.w?.clip ? `<p class="clip">${hear(p.w.clip)}</p>` : ''}
      ${own ? `<div class="two-f"><div class="field"><label for="pt-kind">Kind</label><select id="pt-kind">${Object.entries(ONE).map(([k, n]) => `<option value="${k}" ${k === p.kind ? 'selected' : ''}>${n}</option>`).join('')}</select></div>${text('maker', 'Maker', p.maker)}</div>${text('name', 'Name', p.name, 'Krytox 205g0')}${text('type', 'Type', p.type, 'Linear, screw-in, lube')}` : p.on.length ? `<p class="hint">On ${p.on.map(x => `<a href="#${x}" data-shut>${esc(board(x).board)}</a>`).join(', ')}</p>` : ''}
      <div class="two-f"><div class="field"><label for="pt-qty" id="pt-qty-l">${QTY[p.kind]}</label><div class="step"><button type="button" data-step="-1" aria-label="One less">−</button><input id="pt-qty" value="${p.qty}" inputmode="numeric" autocomplete="off"><button type="button" data-step="1" aria-label="One more">+</button></div><button type="button" class="link ten" data-step="10" ${p.kind === 'switches' ? '' : 'hidden'}>Add a pack of 10</button></div>
      ${p.free ? `<div class="field"><span>Price</span><p class="hint">${typeof p.free === 'string' ? esc(p.free) : 'Came with the board.'}</p></div>` : `<div class="field"><label for="pt-amount">Price paid in total</label><div class="money"><select id="pt-cur" aria-label="Currency">${Object.entries(PRICES.SIGN).map(([k, s]) => `<option value="${k}" ${k === (cr?.cur || 'IDR') ? 'selected' : ''}>${s}</option>`).join('')}</select><input id="pt-amount" value="${cr ? (PRICES.whole(cr.cur) ? Math.round(cr.amount).toLocaleString('id-ID') : cr.amount.toFixed(2)) : ''}" placeholder="850k" autocomplete="off"></div></div>`}</div>
      ${own ? `<div class="field"><span id="pt-on-l">On these boards</span><div class="picks" role="group" aria-labelledby="pt-on-l">${BUILDS.map(b => `<label><input type="checkbox" value="${b.id}" ${p.on.includes(b.id) ? 'checked' : ''}>${esc(b.board)}</label>`).join('')}</div></div>` : ''}
      <div class="field">${PRICES.whenField('pt-when', p.when)}</div>${PRICES.saleFields(p.status, p.sold)}${text('note', 'Your note', p.note, 'Lubed, filmed, bought used')}${text('photo', 'Photo link', PRICES.parts()[p.id]?.photo, 'https://', 'inputmode="url"')}
      ${asked(p)}
      <p class="err" id="pt-err" role="alert" hidden></p>
      <div class="acts">${own && id ? '<button type="button" class="btn quiet del" id="pt-del">Delete</button>' : ''}<button type="button" class="btn quiet" id="pt-cancel">Cancel</button><button class="btn go">Save part</button></div>`;
    dlg.showModal(); dlg.scrollTop = 0; if (!id) $('pt-name').focus();
  }
  const bad = (id, msg) => { $(id).classList.add('bad'); $('pt-err').textContent = msg; $('pt-err').hidden = false; $(id).focus(); };
  const BLOCKED = 'This browser blocked saving. Turn off private browsing and try again.';
  form.addEventListener('input', e => { e.target.classList.remove('bad'); $('pt-err').hidden = true; if (e.target.id === 'pt-kind') { $('pt-qty-l').textContent = QTY[e.target.value]; form.querySelector('.ten').hidden = e.target.value !== 'switches'; } });
  form.addEventListener('click', e => {
    const s = e.target.closest('[data-step]');
    if (s) $('pt-qty').value = Math.max(0, (parseInt($('pt-qty').value, 10) || 0) + Number(s.dataset.step));
    else if (e.target.id === 'pt-cancel' || e.target.closest('[data-shut]')) dlg.close();
    else if (e.target.id === 'pt-del') {
      const { id, name } = editing, was = PRICES.parts()[id];
      if (PRICES.savePart(id, { gone: true })) { dlg.close(); PRICES.toast(`${name} deleted`, () => PRICES.savePart(id, was)); }
      else { $('pt-err').textContent = BLOCKED; $('pt-err').hidden = false; }
    }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = k => $('pt-' + k)?.value.trim() || '', own = editing.own, out = {};
    if (own && !val('name')) return bad('pt-name', 'Give the part a name.');
    if (!/^\d{0,6}$/.test(val('qty'))) return bad('pt-qty', 'Use a whole number.');
    if (val('amount')) { const n = PRICES.parse(val('amount'), $('pt-cur').value); if (n == null) return bad('pt-amount', 'Use a number, like 850k or 1.200.000.'); out.price = { cur: $('pt-cur').value, amount: n }; }
    if (val('photo') && !/^https:\/\/\S+$/.test(val('photo'))) return bad('pt-photo', 'Use a link that starts with https://');
    const when = PRICES.readWhen(val('when')); if (when == null) return bad('pt-when', PRICES.NOTWHEN); if (when) out.when = when;
    const sale = PRICES.readSale(); if (!sale) return bad('st-net', 'Use a number, like 850k or 1.200.000.'); Object.assign(out, sale);
    const n = Number(val('qty') || 0); if (own || n !== base.find(b => b.id === editing.id).qty) out.qty = n;
    if (val('note')) out.note = val('note'); if (val('photo')) out.photo = val('photo');
    if (own) { out.kind = $('pt-kind').value; out.name = val('name'); if (val('maker')) out.maker = val('maker'); if (val('type')) out.type = val('type'); out.on = [...form.querySelectorAll('.picks :checked')].map(x => x.value); }
    const id = editing.id || 'c:' + Date.now().toString(36), was = PRICES.parts()[id], isNew = !editing.id;
    if (own) now = out.kind;
    if (!PRICES.savePart(id, out)) { $('pt-err').textContent = BLOCKED; $('pt-err').hidden = false; return; }
    dlg.close(); if (own && !$('v-parts').hidden) history.replaceState(null, '', '#' + now);
    PRICES.toast(isNew ? `${out.name} added` : 'Part saved', () => PRICES.savePart(id, isNew ? { gone: true } : was || {}));
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) open(b.dataset.part); });

  return { KINDS, ONE, all, get, spare, feel, kind, icon, pic, hear, show, draw, open, onBoard };
})();
