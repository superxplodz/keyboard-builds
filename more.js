/* The wish list and the timeline.
   Wishes are kept with the parts, under a key that starts with w:, { at, kind, name, maker, price, link, photo, note }. */
const WISH = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const KIND = { boards: 'Keyboard', ...PARTS.ONE };
  const own = () => Object.entries(PRICES.parts()).filter(([k, w]) => k.startsWith('w:') && !w.gone).map(([id, w]) => ({ id, ...w }));
  const safe = u => /^https:\/\/\S+$/.test(u || '') ? u : '';
  const icon = k => k === 'boards' ? '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="13" width="38" height="22" rx="3" fill="currentColor" opacity=".3"/><path d="M11 20h26M11 26h4M19 26h12M35 26h2" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/></svg>' : PARTS.icon(k);
  const pic = w => `<span class="pic">${w.photo ? `<img src="${esc(safe(w.photo))}" alt="" data-p="${esc(w.kind)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : icon(w.kind)}</span>`;

  function draw() {
    const mine = PRICES.owner(), list = own().sort((a, b) => a.name.localeCompare(b.name));
    // Boards and parts that were marked as wanted belong here too.
    const boards = BUILDS.filter(b => PRICES.status(b.id) === 'want'), parts = PARTS.all().filter(p => p.status === 'want');
    const all = list.length + boards.length + parts.length, sum = list.reduce((t, w) => t + (w.price ? PRICES.cost(w) : 0), 0);
    document.querySelector('[data-tab=wishlist]').hidden = !all && !mine;
    $('wl-lead').textContent = !all ? mine ? 'Nothing here yet. Add the next board, switches or keycaps you want.' : 'Nothing on the list right now.' : `${all} ${all === 1 ? 'thing' : 'things'} to buy next.${sum ? ` About ${PRICES.rp(sum)} in total.` : ''}`;
    $('wl-add').hidden = !mine;
    const card = (w, attr, tag) => `<li><${attr} class="open">${pic(w)}<strong>${esc(w.name)}</strong><small>${esc([KIND[w.kind], w.maker].filter(Boolean).join(', '))}</small>${w.price ? `<small><em>About ${esc(PRICES.money(w.price))}</em></small>` : ''}${w.note ? `<small>${esc(w.note)}</small>` : ''}</${tag}>${safe(w.link) ? `<a class="shoplink" href="${esc(safe(w.link))}" target="_blank" rel="noopener">See it in the shop</a>` : ''}</li>`;
    $('wl-list').innerHTML = list.map(w => mine ? card(w, `button type="button" data-wish="${esc(w.id)}"`, 'button') : card(w, 'div', 'div')).join('')
      + boards.map(b => card({ kind: 'boards', name: b.board, maker: b.maker, photo: b.photo?.src }, `a href="#${b.id}"`, 'a')).join('')
      + parts.map(p => card({ kind: p.kind, name: p.name, photo: p.photo?.src }, `button type="button" data-part="${esc(p.id)}"`, 'button')).join('');
  }

  /* ---------- editor ---------- */
  let editing = null;
  const form = $('wl-form'), dlg = $('wl-dialog');
  function open(id) {
    if (!PRICES.owner()) return;
    const w = own().find(x => x.id === id) || { kind: 'boards', name: '' }, c = w.price; editing = id ? w : null;
    const text = (k, label, v, ph = '', extra = '') => `<div class="field"><label for="wl-${k}">${label}</label><input id="wl-${k}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off" ${extra}></div>`;
    form.innerHTML = `<h2 id="wl-title">${id ? esc(w.name) : 'Add a wish'}</h2><p class="hint">Only the name is needed.</p>
      ${text('name', 'Name', w.name, 'Keycult No. 2')}
      <div class="two-f"><div class="field"><label for="wl-kind">Kind</label><select id="wl-kind">${Object.entries(KIND).map(([k, n]) => `<option value="${k}" ${k === w.kind ? 'selected' : ''}>${n}</option>`).join('')}</select></div>${text('maker', 'Maker', w.maker)}</div>
      <div class="field"><label for="wl-amount">Price in the shop</label><div class="money"><select id="wl-cur" aria-label="Currency">${Object.entries(PRICES.SIGN).map(([k, s]) => `<option value="${k}" ${k === (c?.cur || 'IDR') ? 'selected' : ''}>${s}</option>`).join('')}</select><input id="wl-amount" value="${c ? (PRICES.whole(c.cur) ? Math.round(c.amount).toLocaleString('id-ID') : c.amount.toFixed(2)) : ''}" placeholder="2,5jt" autocomplete="off"></div></div>
      ${text('link', 'Shop link', w.link, 'https://', 'inputmode="url"')}${text('photo', 'Photo link', w.photo, 'https://', 'inputmode="url"')}${text('note', 'Your note', w.note, 'Wait for the next group buy')}
      <p class="err" id="wl-err" role="alert" hidden></p>
      <div class="acts">${id ? '<button type="button" class="btn quiet del" data-do="del">Delete</button>' : ''}${id && w.kind !== 'boards' ? '<button type="button" class="btn quiet" data-do="got">Bought it</button>' : ''}<button type="button" class="btn quiet" data-do="cancel">Cancel</button><button class="btn go">Save</button></div>`;
    dlg.showModal(); if (!id) $('wl-name').focus();
  }
  const bad = (k, msg) => { $('wl-' + k).classList.add('bad'); $('wl-err').textContent = msg; $('wl-err').hidden = false; $('wl-' + k).focus(); };
  form.addEventListener('input', e => { e.target.classList.remove('bad'); $('wl-err').hidden = true; });
  form.addEventListener('click', e => {
    const act = e.target.dataset.do; if (!act) return; if (act === 'cancel') return dlg.close();
    const { id, at, ...w } = editing, back = () => PRICES.savePart(id, w);
    if (act === 'del') { PRICES.savePart(id, { gone: true }); PRICES.toast(`${w.name} deleted`, back); }
    // A bought wish becomes a part of its own, with today as the date.
    if (act === 'got') { const { link, ...p } = w, to = 'c:' + Date.now().toString(36); PRICES.savePart(to, { ...p, qty: 1, on: [], when: new Date().toLocaleDateString('sv') }); PRICES.savePart(id, { gone: true }); PRICES.toast(`${w.name} moved to ${PARTS.KINDS[w.kind]}`, () => { PRICES.savePart(to, { gone: true }); back(); }); }
    dlg.close();
  });
  form.addEventListener('submit', e => {
    e.preventDefault(); const val = k => $('wl-' + k).value.trim(), out = { kind: val('kind'), name: val('name') };
    if (!out.name) return bad('name', 'Give it a name.');
    if (val('amount')) { const n = PRICES.parse(val('amount'), val('cur')); if (n == null) return bad('amount', 'Use a number, like 850k or 1.200.000.'); out.price = { cur: val('cur'), amount: n }; }
    for (const k of ['link', 'photo']) if (val(k)) { if (!safe(val(k))) return bad(k, 'Use a link that starts with https://'); out[k] = val(k); }
    for (const k of ['maker', 'note']) if (val(k)) out[k] = val(k);
    if (!PRICES.savePart(editing?.id || 'w:' + Date.now().toString(36), out)) { $('wl-err').textContent = 'This browser blocked saving. Turn off private browsing and try again.'; $('wl-err').hidden = false; return; }
    PRICES.toast(editing ? 'Wish saved' : `${out.name} added`); dlg.close();
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('wl-add').onclick = () => open();
  document.addEventListener('click', e => { const b = e.target.closest('[data-wish]'); if (b) open(b.dataset.wish); });
  return { draw, open, all: own };
})();

const TIMELINE = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const MONTH = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function draw() {
    const ev = [], parts = PARTS.all(), put = (w, e) => w && ev.push({ ...e, w: w.replace('<', ''), by: w[0] === '<' });
    for (const b of BUILDS) {
      const got = { name: b.board, attr: `a href="#${b.id}"`, tag: 'a', pic: b.photo ? `<span class="pic"><img src="${esc(b.photo.src)}" alt="" data-p="extras" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>` : `<span class="pic">${drawBoard(b, 0, 0, false, KEYCAPS[b.keycaps]?.caps, 'blank')}</span>` };
      put(PRICES.when(b.id), { ...got, kind: 'Keyboard', cost: PRICES.kit(b.id), paid: PRICES.lines(b.id).length ? PRICES.kit(b.id) ? PRICES.rp(PRICES.kit(b.id)) : 'Free' : '' });
      const s = PRICES.sold(b.id); put(s?.on, { ...got, kind: 'Keyboard sold', out: true, paid: s?.net ? PRICES.rp(s.net) : '' });
    }
    for (const p of parts) {
      const got = { name: p.name, attr: `button type="button" data-part="${esc(p.id)}"`, tag: 'button', pic: PARTS.pic(p) };
      put(p.when, { ...got, kind: PARTS.ONE[p.kind], cost: PRICES.cost(p), paid: p.price ? PRICES.money(p.price) : typeof p.free === 'string' ? 'Free' : '' });
      put(p.sold?.on, { ...got, kind: `${PARTS.ONE[p.kind]} sold`, out: true, paid: p.sold?.net ? PRICES.rp(p.sold.net) : '' });
    }
    const undated = PRICES.mine().filter(b => !PRICES.when(b.id)).length + parts.filter(p => p.here && !p.when && p.name !== 'Stock' && !p.id.startsWith('st:')).length;
    $('tl-lead').textContent = `${ev.filter(e => !e.out).length} purchases with a known date. ${undated} more have no date yet.`;
    ev.sort((a, b) => b.w.padEnd(10, '-').localeCompare(a.w.padEnd(10, '-')) || a.name.localeCompare(b.name));
    const years = [...new Set(ev.map(e => e.w.slice(0, 4)))];
    const sums = years.map(y => { const of = ev.filter(e => !e.out && e.w.startsWith(y)); return [y, of.reduce((t, e) => t + (e.cost || 0), 0), of.length]; }), top = Math.max(1, ...sums.map(s => s[1]));
    $('tl-years').innerHTML = sums.map(([y, t, n]) => `<button type="button" data-y="${y}" style="--p:${t / top * 100}%"><b>${y}</b><i></i><span>${t ? PRICES.short(t) : 'No price'}<small>${n} ${n === 1 ? 'item' : 'items'}</small></span></button>`).join('');
    $('tl-list').innerHTML = years.map(y => {
      const of = ev.filter(e => e.w.startsWith(y)), spent = of.reduce((t, e) => t + (e.cost || 0), 0), groups = [...new Set(of.map(e => e.w.slice(5, 7)))];
      return `<section id="y${y}"><h2 class="sec" tabindex="-1">${y}${spent ? `<span>${PRICES.short(spent)}</span>` : ''}</h2>${groups.map(m => `<h3>${m ? MONTH[+m] : 'Some time this year'}</h3><ul>${of.filter(e => e.w.slice(5, 7) === m).map(e => `<li><${e.attr}>${e.pic}<span><strong>${esc(e.name)}</strong><small>${esc([e.kind, e.by ? 'or earlier' : e.w.length > 7 && `${+e.w.slice(8)} ${MONTH[+e.w.slice(5, 7)]}`].filter(Boolean).join(', '))}</small></span>${e.paid ? `<b${e.out ? ' class="gain"' : ''}>${e.out ? '+' : ''}${esc(e.paid)}</b>` : ''}</${e.tag}></li>`).join('')}</ul>`).join('')}</section>`;
    }).join('');
  }
  $('tl-years').onclick = e => { const b = e.target.closest('button'), s = b && $('y' + b.dataset.y); if (s) { s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); s.querySelector('h2').focus({ preventScroll: true }); } };
  return { draw };
})();
