/* Prices: what was spent on each board, typed in on the site.
   items: one per board, { at, lines: [{ what, cur, amount }], worth, status, sold }. worth is in rupiah.
   status: sale, sold or want. Left out means owned. sold: { net, on }, net in rupiah after fees, on as 2026-08-29. Parts use the same two.
   parts: changes to a part, or a part added on the site, { at, price: { cur, amount }, qty, note, ... }.
   A part on two boards has its price split between them, and switches are split by how many each board uses.
   when: the day something was bought, as 2026-03-11, 2026-03 or 2026. A < in front means by that date.
   Wishes sit in parts too, with a key that starts with w:.
   The site is view only until a GitHub token that can write to the repo is connected. After that, edits go to prices.json. */
const PRICES = (() => {
  const REPO = 'superxplodz/keyboard-builds', FILE = `https://api.github.com/repos/${REPO}/contents/prices.json`;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const SIGN = { IDR: 'Rp', EUR: '€', GBP: '£', USD: '$', JPY: '¥', AUD: 'A$', CAD: 'C$', SGD: 'S$' };
  const RATES = { EUR: 19694.42, GBP: 23610.17, USD: 18471.6, JPY: 113.47, AUD: 12019.79, CAD: 12841.95, SGD: 14205.44 }, whole = cur => cur === 'IDR' || cur === 'JPY'; // no cents
  const OTHER = 'other', STATUS = { own: 'Have it', sale: 'For sale', sold: 'Sold', want: 'Wanted' };
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const keep = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let rates = { ...RATES, ...load('kb-rates') }, token = load('kb-gh'), redraw = () => {};
  // Only the owner's browser keeps edits. Everyone else sees what is on GitHub.
  let items = token && load('kb-prices') || {}, parts = token && load('kb-parts') || {};
  const owner = () => !!token, mode = () => document.body.classList.toggle('owner', owner());
  mode();

  const inRp = l => l.cur === 'IDR' ? l.amount : l.amount * (rates[l.cur] || 0);
  const lines = id => items[id]?.lines || [];
  const kit = id => lines(id).reduce((t, l) => t + inRp(l), 0);
  const worth = id => items[id]?.worth || 0;
  const cost = p => p.price ? inRp(p.price) : 0;
  const paidOn = id => PARTS.all().filter(p => p.price && p.on.includes(id));
  const used = (id, p) => (BUILDS.find(b => b.id === id)?.switches || []).reduce((t, s) => t + ('sw:' + s.sw === p.id ? s.n || 0 : 0), 0);
  const share = (id, p) => { const n = p.kind === 'switches' && p.on.reduce((t, x) => t + used(x, p), 0); return cost(p) * (n ? used(id, p) / n : 1 / p.on.length); };
  const spent = id => kit(id) + paidOn(id).reduce((t, p) => t + share(id, p), 0);
  const status = id => items[id]?.status || 'own', sold = id => items[id]?.sold;
  const have = o => !['sold', 'want'].includes(o); // still here, for sale or not
  // Boards that are still here. Sold and wanted ones stay out of every count and total.
  const mine = () => BUILDS.filter(b => have(status(b.id)));
  const has = id => lines(id).length > 0 || paidOn(id).length > 0;
  const boards = () => [...mine().map(b => b.id), OTHER];
  // Rounded per group, so the total always matches the lines under it.
  const byKind = k => Math.round(PARTS.all().filter(p => p.kind === k && p.here).reduce((t, p) => t + cost(p), 0)), kits = () => Math.round(boards().reduce((t, k) => t + kit(k), 0));
  const all = () => kits() + Object.keys(PARTS.KINDS).reduce((t, k) => t + byKind(k), 0);
  const any = () => all() > 0;
  const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
  const short = n => n >= 1e6 ? `Rp${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })}jt` : `Rp${Math.round(n / 1e3)}rb`;
  const money = l => !l.amount ? 'Free' : whole(l.cur) ? SIGN[l.cur] + Math.round(l.amount).toLocaleString('id-ID') : SIGN[l.cur] + l.amount.toFixed(2);

  /* ---------- status and sale, the same fields for boards and parts ---------- */
  const saleFields = (st = 'own', s) => `<div class="sale"><div class="field"><label for="st-status">Status</label><select id="st-status">${Object.entries(STATUS).map(([k, n]) => `<option value="${k}" ${k === st ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="two-f" id="st-sold" ${st === 'sold' ? '' : 'hidden'}><div class="field"><label for="st-net">You received, in rupiah</label><input id="st-net" value="${s?.net ? Math.round(s.net).toLocaleString('id-ID') : ''}" placeholder="900k" autocomplete="off"></div><div class="field"><label for="st-on">Date sold (optional)</label><input id="st-on" type="date" value="${esc(s?.on)}"></div></div></div>`;
  document.addEventListener('change', e => { if (e.target.id === 'st-status') $('st-sold').hidden = e.target.value !== 'sold'; });
  // Returns { status, sold }, or null when the amount is not a price.
  function readSale() {
    const st = $('st-status').value, out = st === 'own' ? {} : { status: st }; if (st !== 'sold') return out;
    const v = $('st-net').value.trim(), net = v ? parse(v, 'IDR') : 0; if (net == null) return null;
    if (net || $('st-on').value) out.sold = { ...(net ? { net } : {}), ...($('st-on').value ? { on: $('st-on').value } : {}) };
    return out;
  }
  const gain = n => `${n < 0 ? '−' : '+'}${rp(Math.abs(n))}`;
  // 2026-03-11, 2026-03 and 2026 are all fine. "by 2026-03" is kept as <2026-03. Returns null when it is not a date.
  const readWhen = v => { v = String(v || '').trim(); if (!v) return ''; const m = v.match(/^(by\s+|<)?(\d{4})(?:-(\d\d))?(?:-(\d\d))?$/i); if (!m || m[3] && (+m[3] < 1 || +m[3] > 12) || m[4] && (+m[4] < 1 || +m[4] > 31)) return null; return (m[1] ? '<' : '') + [m[2], m[3], m[4]].filter(Boolean).join('-'); };
  const sayWhen = w => { if (!w) return ''; const [y, m, d] = w.replace('<', '').split('-').map(Number); return (w[0] === '<' ? 'By ' : '') + (m ? new Date(y, m - 1, d || 1).toLocaleDateString('en-GB', { ...(d ? { day: 'numeric' } : {}), month: 'long', year: 'numeric' }) : y); };
  const when = id => items[id]?.when || '';
  const whenField = (id, w) => `<label for="${id}">When you got it (optional)</label><input id="${id}" value="${esc((w || '').replace('<', 'by '))}" placeholder="2026-03-11 or 2026-03" autocomplete="off">`;
  const NOTWHEN = 'Write the date as 2026-03-11, 2026-03 or 2026.';
  const day = s => s ? new Date(s + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  // Everything that was sold, newest first. cost is null when it was never noted.
  const soldList = () => [
    ...BUILDS.filter(b => status(b.id) === 'sold').map(b => ({ name: b.board, attr: owner() ? `data-price="${b.id}"` : `data-go="${b.id}"`, cost: has(b.id) ? spent(b.id) : null, ...sold(b.id) })),
    ...PARTS.all().filter(p => p.status === 'sold').map(p => ({ name: p.name, attr: `data-part="${esc(p.id)}"`, cost: p.price ? cost(p) : null, ...p.sold }))
  ].sort((a, b) => (b.on || '').localeCompare(a.on || ''));
  const saleLine = (c, s) => [c != null && `Bought ${rp(c)}`, s.net ? `${c != null ? 'sold' : 'Sold for'} ${rp(s.net)}` : c == null && 'Sold', day(s.on)].filter(Boolean).join(', ');

  // Reads 300k, 300rb, 1,2jt, 1.250.000, 99,50 and 131.24. Returns null when it is not a price.
  function parse(v, cur) {
    let t = String(v).toLowerCase().replace(/rp|idr|[€£$\s]/g, ''); if (!t) return null;
    const m = t.match(/^([\d.,]+)(k|rb|ribu|jt|juta|m)?$/); if (!m) return null;
    const mult = !m[2] ? 1 : /^(k|r)/.test(m[2]) ? 1e3 : 1e6; let n = m[1];
    if (/^\d{1,3}([.,]\d{3})+$/.test(n) && mult === 1 && (whole(cur) || n.split(/[.,]/).length > 2)) n = n.replace(/[.,]/g, '');
    else { const i = Math.max(n.lastIndexOf('.'), n.lastIndexOf(',')); if (i >= 0) n = n.slice(0, i).replace(/[.,]/g, '') + '.' + n.slice(i + 1); }
    const x = Number(n) * mult; return Number.isFinite(x) && x >= 0 ? x : null;
  }

  /* ---------- on a build page ---------- */
  function sheet(id) {
    const b = BUILDS.find(x => x.id === id), row = (k, v, c = '') => `<div class="${c}"><dt>${esc(k)}</dt><dd>${v}</dd></div>`;
    const own = PARTS.all().filter(p => p.on.includes(id) && !p.free), w = worth(id);
    const part = p => (p.price || owner()) && row(p.name, `<button type="button" class="link" data-part="${esc(p.id)}">${p.price ? esc(p.price.amount && p.on.length > 1 ? `${rp(share(id, p))}, split over ${p.on.length} boards` : money(p.price)) : 'Add'}</button>`);
    return `<dl>${lines(id).length ? lines(id).map(l => row(l.what, esc(money(l)))).join('') : row('Board', owner() ? `<button type="button" class="link" data-price="${id}">Add</button>` : 'Not noted yet')}${own.map(part).filter(Boolean).join('')}${has(id) ? row('Total', paid(id), 'total') : ''}${w ? row('Worth now', rp(w)) : ''}${sold(id)?.net ? row('Sold for', rp(sold(id).net)) + (has(id) ? row(sold(id).net < spent(id) ? 'Loss' : 'Profit', gain(sold(id).net - spent(id)), 'total') : '') : ''}</dl>
    ${has(id) ? '<p class="tip">Total uses today\'s exchange rate.</p>' : b?.kit?.price ? `<p class="tip">List price of the kit: ${esc(b.kit.price)}.</p>` : ''}
    ${owner() ? `<button type="button" class="btn" data-price="${id}">Edit price and status</button>` : ''}`;
  }

  /* ---------- the Prices tab ---------- */
  function page() {
    const live = mine(), n = live.filter(b => has(b.id)).length, w = boards().reduce((t, k) => t + worth(k), 0);
    $('pr-lead').textContent = any() ? `${rp(all())} spent on what is still here. ${n} of ${live.length} boards have a price.${w ? ` ${rp(w)} worth now.` : ''}` : owner() ? 'Tap a board to add what you paid.' : 'No prices yet.';
    const by = [['Boards', kits(), '#prices'], ...Object.entries(PARTS.KINDS).map(([k, name]) => [name, byKind(k), '#' + k])], top = Math.max(1, ...by.map(x => x[1]));
    $('pr-split').innerHTML = by.map(([k, v, to]) => `<${to === '#prices' ? 'div' : `a href="${to}"`} style="--p:${v / top * 100}%"><span>${k}</span><b>${v ? rp(v) : 'None yet'}</b></${to === '#prices' ? 'div' : 'a'}>`).join('');
    const what = id => [...lines(id).map(l => l.what), ...paidOn(id).map(p => p.name)].join(', ');
    $('pr-list').innerHTML = [...live.map(b => [b.id, b.board]), ...(has(OTHER) || worth(OTHER) ? [[OTHER, 'Everything else']] : [])].map(([id, name]) => { const [open, shut] = owner() ? [`button type="button" data-price="${id}"`, 'button'] : id === OTHER ? ['div', 'div'] : [`a href="#${id}"`, 'a'];
      return `<li><${open}><strong>${esc(name)}</strong>${has(id) ? `<b>${paid(id)}</b>` : owner() ? '<span class="add">Add</span>' : ''}<small>${esc(what(id) || 'No price yet')}</small><small>${worth(id) ? `Worth ${short(worth(id))}` : ''}</small></${shut}></li>`; }).join('');
    const gone = soldList(), known = gone.filter(s => s.cost != null && s.net), up = known.reduce((t, s) => t + s.net - s.cost, 0);
    $('pr-sold').hidden = !gone.length;
    $('pr-sold-lead').textContent = `${rp(gone.reduce((t, s) => t + (s.net || 0), 0))} received.${known.length ? ` ${rp(Math.abs(up))} ${up < 0 ? 'less' : 'more'} than ${known.length === gone.length ? 'they' : 'the ones with a price'} cost.` : ''}`;
    $('pr-sold-list').innerHTML = gone.map(s => `<li><button type="button" ${s.attr}><strong>${esc(s.name)}</strong>${s.net ? s.cost != null ? `<b class="${s.net < s.cost ? 'loss' : 'gain'}">${gain(s.net - s.cost)}</b>` : `<b>${rp(s.net)}</b>` : owner() ? '<span class="add">Add</span>' : ''}<small>${esc(saleLine(s.cost, s))}</small><small></small></button></li>`).join('');
    $('gh-form').hidden = !!token; $('gh-on').hidden = !token;
    $('gh-title').textContent = token ? 'You can edit this site' : 'Owner sign in';
    $('gh-lead').textContent = token ? 'GitHub is connected in this browser. Each change saves to the site.' : 'This site is view only. Connect GitHub in your own browser to edit it.';
  }
  // A short message at the bottom. With undo it stays longer and shows a button.
  let toastT;
  function toast(text, undo) {
    const t = $('toast'); t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button type="button">Undo</button>' : ''}`; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, undo ? 7000 : 2500);
    if (undo) t.querySelector('button').onclick = () => { clearTimeout(toastT); t.hidden = true; undo(); };
  }
  const say = t => { $('gh-msg').textContent = t; };
  const draw = () => { page(); redraw(); };

  /* ---------- editor ---------- */
  let editing = null;
  const rowHtml = (l = { what: '', cur: 'IDR', amount: '' }) => `<div class="row"><input name="what" value="${esc(l.what)}" placeholder="What" aria-label="What it was" autocomplete="off"><select name="cur" aria-label="Currency">${Object.entries(SIGN).map(([k, s]) => `<option value="${k}" ${k === l.cur ? 'selected' : ''}>${s}</option>`).join('')}</select><input name="amount" value="${esc(l.amount === '' ? '' : whole(l.cur) ? Math.round(l.amount).toLocaleString('id-ID') : l.amount.toFixed(2))}" placeholder="Price" aria-label="Price" inputmode="text" autocomplete="off"><button type="button" class="x" aria-label="Remove this line">×</button></div>`;
  function open(id) {
    if (!owner()) return;
    const b = BUILDS.find(x => x.id === id); editing = id;
    const start = lines(id).length ? lines(id) : (b ? ['Kit', 'Shipping'] : ['']).map(what => ({ what, cur: 'IDR', amount: '' }));
    $('pt-form').innerHTML = ''; // both dialogs share the status fields
    $('pr-form').innerHTML = `<h2 id="pr-title">${esc(b ? b.board : 'Everything else')}</h2><p class="hint">${b ? 'Only the board itself. Switches, keycaps and stabs have their own price in Parts. ' : ''}You can type 850k or 1,2jt.</p><div id="rows">${start.map(rowHtml).join('')}</div>
      <button type="button" class="btn" id="more">Add a line</button>
      <div class="worth"><label for="worth">Worth now, in rupiah (optional)</label><input id="worth" value="${worth(id) ? Math.round(worth(id)).toLocaleString('id-ID') : ''}" autocomplete="off"></div>
      ${b ? `<div class="worth">${whenField('when', when(id))}</div>${saleFields(status(id), sold(id))}` : ''}<p class="sum" id="sum"></p><p class="err" id="err" role="alert" hidden></p>
      <div class="acts"><button type="button" class="btn quiet" id="cancel">Cancel</button><button class="btn go">Save</button></div>`;
    total(); $('pr-dialog').showModal();
  }
  const read = () => [...$('rows').children].map(r => { const [w, c, a] = ['what', 'cur', 'amount'].map(n => r.querySelector(`[name=${n}]`)); return { el: a, raw: a.value.trim(), what: w.value.trim() || 'Other', cur: c.value, amount: parse(a.value, c.value) }; });
  const total = () => { $('sum').textContent = 'Total ' + rp(read().reduce((t, l) => t + (l.amount == null ? 0 : inRp(l)), 0)); };
  const form = $('pr-form'), dlg = $('pr-dialog');
  form.addEventListener('input', e => { e.target.classList.remove('bad'); $('err').hidden = true; total(); });
  form.addEventListener('click', e => {
    if (e.target.id === 'more') { $('rows').insertAdjacentHTML('beforeend', rowHtml()); $('rows').lastElementChild.querySelector('input').focus(); }
    else if (e.target.id === 'cancel') dlg.close();
    else if (e.target.classList.contains('x')) { e.target.closest('.row').remove(); total(); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const got = read(), bad = got.filter(l => l.raw && l.amount == null).map(l => l.el), w = $('worth'), wv = w.value.trim() ? parse(w.value, 'IDR') : 0;
    if (wv == null) bad.push(w);
    const sale = $('st-status') ? readSale() : {}; if (!sale) bad.push($('st-net'));
    if (bad.length) { bad.forEach(x => x.classList.add('bad')); $('err').textContent = 'Use a number, like 850k or 1.200.000.'; $('err').hidden = false; bad[0].focus(); return; }
    const got2 = $('when') ? readWhen($('when').value) : ''; if (got2 == null) { $('when').classList.add('bad'); $('err').textContent = NOTWHEN; $('err').hidden = false; $('when').focus(); return; }
    const id = editing, was = items[id];
    items[id] = { at: Date.now(), lines: got.filter(l => l.amount != null).map(({ what, cur, amount }) => ({ what, cur, amount })), ...(wv ? { worth: wv } : {}), ...(got2 ? { when: got2 } : {}), ...sale };
    if (!keep('kb-prices', items)) { $('err').textContent = 'This browser blocked saving. Turn off private browsing and try again.'; $('err').hidden = false; return; }
    dlg.close(); draw(); later();
    toast('Saved', () => { items[id] = { ...(was || { lines: [] }), at: Date.now() }; keep('kb-prices', items); draw(); later(); });
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  function savePart(id, v) {
    if (!owner()) return false;
    parts[id] = { ...v, at: Date.now() };
    if (!keep('kb-parts', parts)) return false;
    draw(); later(); return true;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-price]'); if (b) open(b.dataset.price); const g = e.target.closest('[data-go]'); if (g) location.hash = g.dataset.go; });

  /* ---------- saving to GitHub ---------- */
  // For each board, the newest edit wins.
  const newest = (mine, other) => { for (const [k, v] of Object.entries(other || {})) if (!mine[k] || (v.at || 0) > (mine[k].at || 0)) mine[k] = v; };
  // These receipt lines moved from boards to parts, so an older copy in this browser must not count them twice.
  const MOVED = ['GMK Dots R2 Light 99', '30 JWK FFF switches 7.43', '70 KTT Rose switches 17.85', 'Durock V2 stabs 14.75', 'Hanami Dango Hiragana add-on 18.75'];
  const tidy = () => { for (const v of Object.values(items)) if (v.lines) v.lines = v.lines.filter(l => !MOVED.includes(`${l.what} ${l.amount}`)); };
  const merge = f => { newest(items, f.items); newest(parts, f.parts); tidy(); };
  const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const api = (opt = {}) => fetch(FILE + (opt.method ? '' : '?ref=main&t=' + Date.now()), { ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token } });
  let busy = null;
  async function sync() {
    for (let i = 0; i < 3; i++) {
      const r = await api(); if (!r.ok) throw r.status;
      const f = await r.json(), old = JSON.parse(unb64(f.content)); merge(old); keep('kb-prices', items); keep('kb-parts', parts);
      if (JSON.stringify([old.items, old.parts]) === JSON.stringify([items, parts])) return;
      const p = await api({ method: 'PUT', body: JSON.stringify({ message: 'Update prices and parts', branch: 'main', sha: f.sha, content: b64(JSON.stringify({ v: 1, rates, items, parts }, null, 2) + '\n') }) });
      if (p.ok) return; if (p.status !== 409 && p.status !== 422) throw p.status;
    }
    throw 409;
  }
  const push = () => busy = (busy || Promise.resolve()).then(async () => {
    say('Saving to GitHub.');
    try { await sync(); draw(); say('Saved to GitHub. The site updates in a minute or two.'); }
    catch (s) { say([401, 403, 404].includes(s) ? 'GitHub refused the token. Check that it covers keyboard-builds with Contents set to Read and write, then connect again.' : 'Could not reach GitHub. Your prices are safe in this browser. Try again later.'); }
  });
  // Several quick taps become one save.
  let laterT; const later = () => { if (token) { clearTimeout(laterT); laterT = setTimeout(push, 3000); } };
  // Editing opens only for a token that can write to the repo.
  $('gh-form').onsubmit = async e => {
    e.preventDefault(); const t = $('gh-token').value.trim(); if (!t) { say('Paste your token first.'); return; }
    say('Checking the token.');
    let r; try { r = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + t } }); } catch (x) { say('Could not reach GitHub. Check your connection and try again.'); return; }
    if (!r.ok || !(await r.json()).permissions?.push) { say('That token cannot edit this site. It must cover keyboard-builds, with Contents set to Read and write.'); return; }
    token = t; keep('kb-gh', t); $('gh-token').value = ''; mode();
    newest(items, load('kb-prices')); newest(parts, load('kb-parts')); tidy(); draw(); push();
  };
  $('gh-off').onclick = () => { token = null; keep('kb-gh', null); mode(); draw(); say('Disconnected. This browser is view only now.'); };
  $('gh-push').onclick = push;

  async function start(fn) {
    redraw = fn; tidy();
    // Wait for the saved prices, so sold boards don't flash up first. Draw anyway if they are slow.
    const slow = setTimeout(draw, token && load('kb-prices') ? 0 : 1500);
    try { const f = await (await fetch('prices.json', { cache: 'no-store' })).json(); merge(f); if (!load('kb-rates') && f.rates) rates = { ...rates, ...f.rates }; } catch (e) {}
    clearTimeout(slow); draw();
    if (token) push();
    // Exchange rates once a day. The saved ones are used when this fails.
    if (rates.got !== new Date().toDateString()) try {
      const q = (await (await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=IDR,USD,GBP,JPY,AUD,CAD,SGD')).json()).rates;
      if (q.IDR && q.USD && q.GBP) { rates = { got: new Date().toDateString(), EUR: q.IDR, GBP: q.IDR / q.GBP, USD: q.IDR / q.USD, JPY: q.JPY ? q.IDR / q.JPY : rates.JPY, ...Object.fromEntries(['AUD', 'CAD', 'SGD'].filter(c => q[c]).map(c => [c, q.IDR / q[c]])) }; keep('kb-rates', rates); if (any()) draw(); }
    } catch (e) {}
  }
  const paid = id => spent(id) ? rp(spent(id)) : 'Free';
  return { owner, kit, lines, when, readWhen, sayWhen, whenField, NOTWHEN, day, start, sheet, spent, paid, has, any, all, rp, short, parse, money, cost, whole, SIGN, STATUS, status, sold, have, mine, gain, saleLine, saleFields, readSale, parts: () => parts, savePart, toast };
})();
