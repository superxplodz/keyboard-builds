/* Prices: what was spent on each board, typed in on the site.
   An entry: { at, lines: [{ what, cur, amount }], worth }. worth is in rupiah.
   Edits are kept in this browser. With a GitHub token they are also written to prices.json. */
const PRICES = (() => {
  const REPO = 'superxplodz/keyboard-builds', FILE = `https://api.github.com/repos/${REPO}/contents/prices.json`;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const SIGN = { IDR: 'Rp', EUR: '€', GBP: '£', USD: '$' };
  const OTHER = 'other';
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const keep = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let items = load('kb-prices') || {}, rates = load('kb-rates') || { EUR: 19709.66, GBP: 23542.92, USD: 18428.85 }, token = load('kb-gh'), redraw = () => {};

  const inRp = l => l.cur === 'IDR' ? l.amount : l.amount * (rates[l.cur] || 0);
  const lines = id => items[id]?.lines || [];
  const spent = id => lines(id).reduce((t, l) => t + inRp(l), 0);
  const worth = id => items[id]?.worth || 0;
  const has = id => lines(id).length > 0;
  const ids = () => Object.keys(items).filter(k => has(k) || worth(k));
  const any = () => ids().some(has);
  const all = () => ids().reduce((t, k) => t + spent(k), 0);
  const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
  const short = n => n >= 1e6 ? `Rp${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })}jt` : `Rp${Math.round(n / 1e3)}rb`;
  const money = l => l.cur === 'IDR' ? rp(l.amount) : SIGN[l.cur] + l.amount.toFixed(2);

  // Reads 300k, 300rb, 1,2jt, 1.250.000, 99,50 and 131.24. Returns null when it is not a price.
  function parse(v, cur) {
    let t = String(v).toLowerCase().replace(/rp|idr|[€£$\s]/g, ''); if (!t) return null;
    const m = t.match(/^([\d.,]+)(k|rb|ribu|jt|juta|m)?$/); if (!m) return null;
    const mult = !m[2] ? 1 : /^(k|r)/.test(m[2]) ? 1e3 : 1e6; let n = m[1];
    if (/^\d{1,3}([.,]\d{3})+$/.test(n) && mult === 1 && (cur === 'IDR' || n.split(/[.,]/).length > 2)) n = n.replace(/[.,]/g, '');
    else { const i = Math.max(n.lastIndexOf('.'), n.lastIndexOf(',')); if (i >= 0) n = n.slice(0, i).replace(/[.,]/g, '') + '.' + n.slice(i + 1); }
    const x = Number(n) * mult; return Number.isFinite(x) && x >= 0 ? x : null;
  }

  /* ---------- on a build page ---------- */
  function sheet(id) {
    const b = BUILDS.find(x => x.id === id), row = (k, v, c = '') => `<div class="${c}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
    const conv = lines(id).some(l => l.cur !== 'IDR'), w = worth(id);
    return `${has(id) || w ? `<dl>${lines(id).map(l => row(l.what, money(l))).join('')}${has(id) ? row('Total', rp(spent(id)), 'total') : ''}${w ? row('Worth now', rp(w)) : ''}</dl>${conv ? `<p class="tip">Total uses today's exchange rate.</p>` : ''}` : `<p class="tip">No price yet.${b?.kit?.price ? ` Shops listed the kit at ${esc(b.kit.price)}.` : ''}</p>`}
    <button type="button" class="btn" data-price="${id}">${has(id) || w ? 'Edit prices' : 'Add prices'}</button>`;
  }

  /* ---------- the Prices tab ---------- */
  function page() {
    const n = BUILDS.filter(b => has(b.id)).length, w = ids().reduce((t, k) => t + worth(k), 0);
    $('pr-lead').textContent = any() ? `${rp(all())} spent. ${n} of ${BUILDS.length} boards priced.${w ? ` ${rp(w)} worth now.` : ''}` : 'Tap a board to add what you paid.';
    $('pr-list').innerHTML = [...BUILDS.map(b => [b.id, b.board]), [OTHER, 'Everything else']].map(([id, name]) => `<li><button type="button" data-price="${id}"><strong>${esc(name)}</strong>${has(id) ? `<b>${rp(spent(id))}</b>` : `<span class="add">Add</span>`}<small>${esc(has(id) ? lines(id).map(l => l.what).join(', ') : id === OTHER ? 'Loose switches, tools, stands' : 'No price yet')}</small><small>${worth(id) ? `Worth ${short(worth(id))}` : ''}</small></button></li>`).join('');
    $('gh-form').hidden = !!token; $('gh-on').hidden = !token;
    $('gh-lead').textContent = token ? 'GitHub is connected. Each change saves to the site.' : 'Prices stay in this browser until you connect GitHub. After that, anyone who opens the site can see them.';
  }
  const say = t => { $('gh-msg').textContent = t; };
  const draw = () => { page(); redraw(); };

  /* ---------- editor ---------- */
  let editing = null;
  const rowHtml = (l = { what: '', cur: 'IDR', amount: '' }) => `<div class="row"><input name="what" value="${esc(l.what)}" placeholder="What" aria-label="What it was" autocomplete="off"><select name="cur" aria-label="Currency">${Object.entries(SIGN).map(([k, s]) => `<option value="${k}" ${k === l.cur ? 'selected' : ''}>${s}</option>`).join('')}</select><input name="amount" value="${esc(l.amount === '' ? '' : l.cur === 'IDR' ? Math.round(l.amount).toLocaleString('id-ID') : l.amount.toFixed(2))}" placeholder="Price" aria-label="Price" inputmode="text" autocomplete="off"><button type="button" class="x" aria-label="Remove this line">×</button></div>`;
  function open(id) {
    const b = BUILDS.find(x => x.id === id); editing = id;
    const start = has(id) ? lines(id) : (b ? ['Board', 'Switches', 'Keycaps'] : ['']).map(what => ({ what, cur: 'IDR', amount: '' }));
    $('pr-form').innerHTML = `<h2 id="pr-title">${esc(b ? b.board : 'Everything else')}</h2><p class="hint">You can type 850k or 1,2jt. Lines without a price are skipped.</p><div id="rows">${start.map(rowHtml).join('')}</div>
      <button type="button" class="btn" id="more">Add a line</button>
      <div class="worth"><label for="worth">Worth now, in rupiah (optional)</label><input id="worth" value="${worth(id) ? Math.round(worth(id)).toLocaleString('id-ID') : ''}" autocomplete="off"></div>
      <p class="sum" id="sum"></p><p class="err" id="err" role="alert" hidden></p>
      <div class="acts"><button type="button" class="btn quiet" id="cancel">Cancel</button><button class="btn go">Save prices</button></div>`;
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
    if (bad.length) { bad.forEach(x => x.classList.add('bad')); $('err').textContent = 'Use a number, like 850k or 1.200.000.'; $('err').hidden = false; bad[0].focus(); return; }
    items[editing] = { at: Date.now(), lines: got.filter(l => l.amount != null).map(({ what, cur, amount }) => ({ what, cur, amount })), ...(wv ? { worth: wv } : {}) };
    if (!keep('kb-prices', items)) { $('err').textContent = 'This browser blocked saving. Turn off private browsing and try again.'; $('err').hidden = false; return; }
    dlg.close(); draw(); if (token) push();
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-price]'); if (b) open(b.dataset.price); });

  /* ---------- saving to GitHub ---------- */
  // For each board, the newest edit wins.
  const merge = other => { for (const [k, v] of Object.entries(other || {})) if (!items[k] || (v.at || 0) > (items[k].at || 0)) items[k] = v; };
  const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const api = (opt = {}) => fetch(FILE + (opt.method ? '' : '?ref=main&t=' + Date.now()), { ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token } });
  let busy = null;
  async function sync() {
    for (let i = 0; i < 3; i++) {
      const r = await api(); if (!r.ok) throw r.status;
      const f = await r.json(), old = JSON.parse(unb64(f.content)); merge(old.items); keep('kb-prices', items);
      if (JSON.stringify(old.items) === JSON.stringify(items)) return;
      const p = await api({ method: 'PUT', body: JSON.stringify({ message: 'Update prices', branch: 'main', sha: f.sha, content: b64(JSON.stringify({ v: 1, rates, items }, null, 2) + '\n') }) });
      if (p.ok) return; if (p.status !== 409 && p.status !== 422) throw p.status;
    }
    throw 409;
  }
  const push = () => busy = (busy || Promise.resolve()).then(async () => {
    say('Saving to GitHub.');
    try { await sync(); draw(); say('Saved to GitHub. The site updates in a minute or two.'); }
    catch (s) { say([401, 403, 404].includes(s) ? 'GitHub refused the token. Check that it covers keyboard-builds with Contents set to Read and write, then connect again.' : 'Could not reach GitHub. Your prices are safe in this browser. Try again later.'); }
  });
  $('gh-form').onsubmit = e => { e.preventDefault(); const t = $('gh-token').value.trim(); if (!t) { say('Paste your token first.'); return; } token = t; keep('kb-gh', t); $('gh-token').value = ''; page(); push(); };
  $('gh-off').onclick = () => { token = null; keep('kb-gh', null); page(); say('Disconnected. Prices already on GitHub stay there.'); };
  $('gh-push').onclick = push;

  async function start(fn) {
    redraw = fn; draw();
    try { const f = await (await fetch('prices.json', { cache: 'no-store' })).json(); merge(f.items); if (!load('kb-rates') && f.rates) rates = f.rates; draw(); } catch (e) {}
    // Exchange rates once a day. The saved ones are used when this fails.
    if (rates.got !== new Date().toDateString()) try {
      const q = (await (await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=IDR,USD,GBP')).json()).rates;
      if (q.IDR && q.USD && q.GBP) { rates = { got: new Date().toDateString(), EUR: q.IDR, GBP: q.IDR / q.GBP, USD: q.IDR / q.USD }; keep('kb-rates', rates); if (any()) draw(); }
    } catch (e) {}
  }
  return { start, sheet, spent, has, any, all, rp, short, parse };
})();
