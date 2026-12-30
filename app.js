{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const sum = a => a.reduce((t, n) => t + n, 0);
const { mine, status, have } = PRICES;
BUILDS.forEach((b, i) => { b.no = i + 1; b.kit ||= {}; b.total = sum(b.switches.map(s => s.n || 0)); });
const caps = b => b.capColors ? { ...KEYCAPS[b.keycaps], caps: b.capColors } : KEYCAPS[b.keycaps] || {};
const capName = b => b.bare ? 'None right now' : b.capLine || caps(b).name || b.keycaps;
const sizes = b => [b.size, ...(b.also || [])];
const isHE = b => b.switches.some(s => SWITCHES[s.sw]?.type === 'Hall effect');
const grams = g => g >= 1000 ? `${+(g / 1000).toFixed(2)} kg` : `${g} g`;
const weight = b => b.kit.weight ? `${grams(b.kit.weight)}, ${b.kit.wnote}` : '';
const mm = n => Number.isInteger(n) ? n + '.0' : n;

/* ---------- pictures ---------- */
const mat = (b, h = 8, zones) => `<span class="mat" style="--w:20"><span class="g"></span>${drawBoard(b, 20, h, zones, caps(b).caps)}</span>`;
const says = x => x ? `<p class="says"><b>Alexotos</b> ${esc(x.text)} <a href="${esc(x.url)}" target="_blank" rel="noopener">Read it</a></p>` : '';
// A photo that fails to load is swapped for the drawing of the same board.
const photo = (p, alt, b, eager) => p ? `<span class="ph"><img src="${esc(p.src)}" alt="${esc(alt)}" data-b="${b ? b.id : ''}" ${eager ? '' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" style="${p.pos ? `object-position:${p.pos};` : ''}${p.zoom ? `scale:${p.zoom};transform-origin:${p.pos}` : ''}"></span>` : drawn(b);
const drawn = b => `<span class="ph draw">${mat(b, 15)}</span>`;
addEventListener('error', e => { const el = e.target; if (el.tagName !== 'IMG') return; if (el.dataset.p) { el.outerHTML = PARTS.icon(el.dataset.p, el.dataset.t); return; } if (!el.dataset.b) return; const b = BUILDS.find(x => x.id === el.dataset.b), ph = el.closest('.ph'); if (b && ph) { const sl = ph.closest('.slide'); if (sl?.previousElementSibling || sl?.nextElementSibling) { const box = sl.parentElement; sl.remove(); atSlide(box); if (box.children.length === 1) box.closest('.gal').classList.add('one'); return; } if (ph.nextElementSibling?.className === 'src') ph.nextElementSibling.remove(); ph.outerHTML = drawn(b); } }, true);
const line = p => `Photo: ${p.by}.${p.note ? ` ${p.note}.` : ''}`;
const zoom = (p, html) => p ? `<button type="button" class="zoom" data-zoom="${esc(line(p))}" aria-label="See the photo full size">${html}</button>` : html;
const credit = p => p ? `<p class="src">Photo: ${esc(p.by)}${p.note ? `. ${esc(p.note)}.` : ''}</p>` : '';

/* ---------- builds list ---------- */
const WIDTH = { TKL: 6, '75%': 5, '70%': 4.8, '65%': 4, Alice: 4.5, '60%': 3, HHKB: 2.9, '40%': 2.5, Split: 2, Numpad: 1 };
const FILTERS = [
  ['All', () => true], ...['TKL', '75%', '70%', '65%', '60%', 'HHKB', '40%', 'Alice', 'Split', 'Numpad'].map(s => [s, b => sizes(b).includes(s)]),
  ['Hall effect', isHE]
].map(([n, t]) => [n, b => have(status(b.id)) && t(b)]).concat([['For sale', 'sale'], ['Wanted', 'want'], ['Sold', 'sold']].map(([n, s]) => [n, b => status(b.id) === s]));
const chips = () => FILTERS.filter(f => BUILDS.some(f[1]));
const st = { f: 'All', facet: null, back: 0 };
const words = b => [b.board, b.maker, b.colorway, ...sizes(b), b.material, b.plate, b.mount, b.pcb, b.mode, b.stabs, capName(b), b.mods, b.notes, ...b.switches.flatMap(s => [s.name, SWITCHES[s.sw]?.type, SWITCHES[s.sw]?.silent && 'silent'])].join(' ').toLowerCase();
const short = s => s.name.replace(/, lubed.*$/, '');
const who = b => [b.maker, b.colorway].filter(Boolean).join(', ');
// What is on the board, said in one line: "Gateron Ink Red with GMK Dots".
const inside = b => { const sw = b.switches.map(short).join(', ').replace(/, (?=[^,]*$)/, ' and '), kc = b.keycaps && b.keycaps !== 'Stock' ? capName(b) : ''; return sw || kc ? `<p class="parts">${esc(sw && kc ? `${sw} with ${kc}` : sw || kc)}</p>` : ''; };
const label = b => { const s = status(b.id); return s === 'own' ? '' : `<span class="tag ${s}">${PRICES.STATUS[s]}</span>`; };
const card = b => `<a class="card" href="#${b.id}">${photo(b.photo, [b.board, b.colorway].filter(Boolean).join(", "), b)}<span class="name"><h2>${esc(b.board)}</h2><span class="size">${esc(sizes(b).join(', '))}</span></span><p>${label(b)}${esc(who(b))}</p>${inside(b)}${$('sort').value === 'cost' && PRICES.has(b.id) ? `<p class="cost">${PRICES.paid(b.id)}</p>` : ''}</a>`;

const got = b => (PRICES.when(b.id) || '').replace('<', '');
function list() {
  if (!chips().some(f => f[0] === st.f)) st.f = 'All';
  const q = $('q').value.toLowerCase().split(/\s+/).filter(Boolean), test = FILTERS.find(f => f[0] === st.f)[1];
  const hit = BUILDS.filter(b => test(b) && (!st.facet || st.facet.get(b).includes(st.facet.v)) && q.every(w => words(b).includes(w)));
  const by = { no: (a, b) => a.no - b.no, name: (a, b) => a.board.localeCompare(b.board), big: (a, b) => WIDTH[b.size] - WIDTH[a.size], small: (a, b) => WIDTH[a.size] - WIDTH[b.size], heavy: (a, b) => (b.kit.weight || 0) - (a.kit.weight || 0), cost: (a, b) => PRICES.spent(b.id) - PRICES.spent(a.id), new: (a, b) => got(b).localeCompare(got(a)) };
  $('list').innerHTML = hit.sort(by[$('sort').value]).map(card).join('');
  $('chips').innerHTML = (st.facet ? `<button type="button" data-x aria-pressed="true">${esc(st.facet.v)} ×</button>` : '') + chips().map(([n, t]) => `<button type="button" data-f="${n}" aria-pressed="${n === st.f && !st.facet}">${n}<span>${BUILDS.filter(t).length}</span></button>`).join('');
  const N = mine().length; $('count').textContent = ['For sale', 'Wanted', 'Sold'].includes(st.f) || hit.length === N ? '' : `${hit.length} of ${N} boards`;
  if ($('sort').value === 'heavy') $('count').textContent = 'Boards with no listed weight come last.';
  if ($('sort').value === 'new' && mine().some(b => !got(b))) $('count').textContent = 'Boards with no date come last.';
  if ($('sort').value === 'cost') $('count').textContent = 'Boards with no price come last.';
  $('none').hidden = hit.length > 0;
}
// After a filter, go back to the top of the list if it was scrolled past.
const toList = () => { const y = $('list-top').getBoundingClientRect().top + scrollY; if (scrollY > y) scrollTo(0, y); };
$('q').oninput = $('sort').onchange = () => { list(); toList(); };
const setView = v => { $('list').classList.toggle('as-list', v === 'list'); for (const x of $('view').children) x.setAttribute('aria-pressed', x.dataset.v === v); };
$('view').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (!v) return; setView(v); try { localStorage.setItem('kb-view', v); } catch (x) {} };
{ let v; try { v = localStorage.getItem('kb-view'); } catch (x) {} setView(v === 'list' ? 'list' : 'grid'); }
$('chips').onclick = e => { const el = e.target.closest('button'); if (!el) return; st.facet = null; if (el.dataset.f) st.f = el.dataset.f; const x = $('chips').scrollLeft; list(); $('chips').scrollLeft = x; toList(); };
$('reset').onclick = () => { st.f = 'All'; st.facet = null; $('q').value = ''; list(); };

const tiles = () => { $('sum').textContent = `${mine().length} boards, ${sum(mine().map(b => b.total)).toLocaleString('id-ID')} switches installed and ${sum(PARTS.all().filter(p => p.kind === 'switches' && p.here).map(p => p.qty))} loose.${PRICES.any() ? ` ${PRICES.short(PRICES.all())} spent on it.` : ''}`; };

/* ---------- the board you can type on ---------- */
const touch = matchMedia('(pointer: coarse)').matches, playable = () => mine().filter(b => CODES[b.layout]);
// Small boards first on phones, so the keys are big enough to tap.
const pool = () => touch ? playable().filter(b => ['60%', 'HHKB', '40%', 'Split', '65%'].includes(b.size)) : playable();
let cur = Math.floor(Math.random() * 99), chars = 0, t0 = 0, last = 0;
function pick() {
  const p = pool(), b = p[cur % p.length];
  $('live').innerHTML = drawBoard(b, 0, 0, false, caps(b).caps, caps(b).blank ? 'blank' : 'print');
  $('live-name').href = '#' + b.id; $('live-name').textContent = b.board; $('live-hint').textContent = touch ? 'Tap the keys' : 'Type on your keyboard'; $('wpm').textContent = 0; chars = 0; t0 = 0;
}
$('again').onclick = () => { cur = (cur + 1) % pool().length; pick(); };
const press = (el, on) => el.classList.toggle('down', on);
function count(code) {
  const now = performance.now(); if (!t0 || now - last > 3000) { chars = 0; t0 = now; } last = now;
  if (code === 'Backspace') chars = Math.max(0, chars - 1); else if (letterOf(code) || code === 'Space') chars++;
  const min = (now - t0) / 60000; $('wpm').textContent = chars > 3 && min > 0 ? Math.round((chars - 1) / 5 / min) : 0;
}
const typing = e => !$('v-builds').hidden && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]') && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
const inView = () => { const r = $('live').getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight; };
const same = code => [...$('live').querySelectorAll(`[data-k="${code}"]`)].concat(code === 'Backquote' && !$('live').querySelector('[data-k="Backquote"]') ? [...$('live').querySelectorAll('[data-k="Escape"]')] : []);
addEventListener('keydown', e => {
  if (!typing(e) || !inView()) return;
  const hit = same(e.code); hit.forEach(k => press(k, true));
  // Space would scroll the page away from the board.
  if (e.code === 'Space' && !/BUTTON|A|SUMMARY/.test(e.target.tagName)) e.preventDefault();
  if (!e.repeat) count(e.code);
});
addEventListener('keyup', e => same(e.code).forEach(k => press(k, false)));
addEventListener('blur', () => $('live').querySelectorAll('.down').forEach(k => press(k, false)));
$('live').addEventListener('pointerdown', e => { const k = e.target.closest('[data-k]'); if (!k) return; press(k, true); count(k.dataset.k); setTimeout(() => press(k, false), 130); });

/* ---------- one build ---------- */
const { feel, kind } = PARTS;
const group = (title, rows, tip) => { rows = rows.filter(r => r[1]); return rows.length ? `<section><h2>${title}</h2><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${tip ? `<p class="tip">${esc(tip)}</p>` : ''}</section>` : ''; };
const like = b => mine().filter(x => x !== b).map(x => [x, sizes(x).some(s => sizes(b).includes(s)) * 3 + (x.maker === b.maker) * 2 + (!!x.mount && x.mount === b.mount) + (x.material === b.material) + (isHE(x) && isHE(b)) * 3]).sort((a, c) => c[1] - a[1]).slice(0, 3).map(x => x[0]);

const filesOf = b => {
  if (!b.files) return '';
  const via = b.files.some(f => /VIA/.test(f.name + f.note)), qmk = b.files.some(f => /QMK/.test(f.note));
  const go = (u, n) => `<a href="https://${u}" target="_blank" rel="noopener">${n}</a>`;
  return `<section class="files"><h2>Keymap files</h2><ul>${b.files.map(f => `<li><a href="${esc(f.src)}" download>${esc(f.name)}</a>${f.note ? `<small>${esc(f.note)}</small>` : ''}</li>`).join('')}</ul>${via || qmk ? `<p class="tip">Open ${via ? 'VIA' : 'QMK'} files in ${via ? go('usevia.app', 'VIA') : go('config.qmk.fm', 'QMK Configurator')}.</p>` : ''}</section>`;
};

// Swipe through the photos on a phone, or use the arrows.
const gallery = b => {
  const all = [b.photo, ...(b.more || [])].filter(Boolean), name = [b.board, b.colorway].filter(Boolean).join(', ');
  if (all.length < 2) return `${zoom(b.photo, photo(b.photo, name, b, true))}${credit(b.photo)}`;
  return `<div class="gal" data-n="0"><div class="slides" tabindex="0" role="group" aria-label="Photos of the ${esc(b.board)}">${all.map((p, i) => `<div class="slide" data-by="${esc(line(p))}">${zoom(p, photo(p, `${name}${p.note ? `. ${p.note}` : ''}`, b, !i))}</div>`).join('')}</div>
    <button type="button" class="step prev" data-slide="-1" aria-label="Previous photo" hidden><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="step next" data-slide="1" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    <div class="cap"><p class="src">${esc(line(all[0]))}</p><span class="dots" aria-hidden="true">${all.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span></div></div>`;
};
const slideTo = (gal, n) => { const s = gal.querySelector('.slides'), el = s.children[n]; if (el) s.scrollTo({ left: el.offsetLeft - s.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
function atSlide(s) {
  const gal = s.closest('.gal'), n = Math.min(s.children.length - 1, Math.round(s.scrollLeft / s.clientWidth)); if (+gal.dataset.n === n && s.children.length === gal.querySelector('.dots').children.length) return;
  gal.dataset.n = n; gal.querySelector('.src').textContent = s.children[n].dataset.by; gal.querySelector('.dots').innerHTML = [...s.children].map((_, i) => `<i${i === n ? ' class="on"' : ''}></i>`).join('');
  gal.querySelector('.prev').hidden = !n; gal.querySelector('.next').hidden = n === s.children.length - 1;
}
$('v-build').addEventListener('scroll', e => { if (e.target.classList?.contains('slides')) atSlide(e.target); }, true);
$('v-build').addEventListener('click', e => { const s = e.target.closest('[data-slide]'); if (s) { const g = s.closest('.gal'); slideTo(g, +g.dataset.n + +s.dataset.slide); } });
$('v-build').addEventListener('keydown', e => { if (e.target.classList?.contains('slides') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); const g = e.target.closest('.gal'); slideTo(g, +g.dataset.n + (e.key === 'ArrowLeft' ? -1 : 1)); } });

/* ---------- share: a link that shows the board's own photo in a chat ---------- */
document.addEventListener('click', async e => {
  const s = e.target.closest('[data-share]'); if (!s) return;
  const b = BUILDS.find(x => x.id === s.dataset.share), url = new URL(`b/${b.id}.html`, location.href.split(/[?#]/)[0]).href;
  if (touch && navigator.share) { try { await navigator.share({ title: b.board, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); PRICES.toast('Link copied'); } catch (x) { prompt('Copy this link', url); }
});

/* ---------- sound tests ---------- */
document.addEventListener('click', e => {
  const h = e.target.closest('[data-yt]'); if (!h) return; const { yt, src, say } = h.dataset;
  // YouTube only plays when it knows which site is asking, so this one frame sends the address of the site.
  $('snd-body').innerHTML = (yt ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?autoplay=1&rel=0" title="Sound test" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>` : `<audio src="${esc(src)}" controls autoplay></audio>`) + `<p>${esc(say)}${yt ? ` <a href="https://www.youtube.com/watch?v=${encodeURIComponent(yt)}" target="_blank" rel="noopener">Open on YouTube</a>` : ''}</p>`;
  $('sound').showModal();
});
$('sound').onclose = () => $('snd-body').innerHTML = '';
$('sound').onclick = e => { if (e.target === $('sound') || e.target.closest('[data-close]')) { $('snd-body').innerHTML = ''; $('sound').close(); } };

// The four things people look for first, under the name on a phone.
const glance = b => `<dl class="glance">${[['Layout', sizes(b).join(', ')], ['Switches', b.switches.map(short).join(', ')], ['Keycaps', capName(b)], ['Spent', PRICES.has(b.id) ? PRICES.paid(b.id) : '']].filter(r => r[1] && r[1] !== 'undefined').map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
function showBuild(b) {
  const row = have(status(b.id)) ? mine() : BUILDS.filter(x => !have(status(x.id))), at = row.indexOf(b), prev = row[(at + row.length - 1) % row.length], next = row[(at + 1) % row.length], gone = PRICES.sold(b.id), zoned = b.switches.some(s => s.zone), k = b.kit, kc = caps(b), open = $('v-build').querySelector('.fold.cost')?.open, wide = matchMedia('(min-width:820px)').matches ? ' open' : '';
  $('v-build').innerHTML = `<div class="bar"><a href="#builds">All builds</a><div><a href="#${prev.id}" aria-label="Previous build, ${esc(prev.board)}">Previous</a><a href="#${next.id}" aria-label="Next build, ${esc(next.board)}">Next</a></div></div>
  <div class="show"><div>${gallery(b)}</div>
  <div><div class="title"><h1 tabindex="-1">${esc(b.board)}</h1><button type="button" class="btn share" aria-label="Share" data-share="${b.id}"><svg viewBox="0 0 24 24"><path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v7.5h14V12"/></svg><span>Share</span></button></div><p class="sub">${esc(who(b))}</p>${label(b) ? `<p class="state">${label(b)}${status(b.id) === 'sold' ? esc(PRICES.saleLine(PRICES.has(b.id) ? PRICES.spent(b.id) : null, gone || {})) : ''}</p>` : ''}${b.about ? `<p class="about">${esc(b.about)}</p>` : ''}${b.notes ? `<p class="my">${esc(b.notes)}.</p>` : ''}${says(b.alex)}${glance(b)}</div></div>
  <div class="sheet"><div><section><h2>Switches</h2>${b.switches.length ? '' : '<p class="tip">Not noted yet.</p>'}<ul class="sw">${b.switches.map(s => {
    const w = SWITCHES[s.sw] || {}, spare = PARTS.spare('sw:' + s.sw), bits = [feel(w), [s.where && `On the ${s.where}`, spare > 0 && `${spare}\u00a0spare`].filter(Boolean).join(', '), w.shop && `List price ${w.shop}`].filter(Boolean);
    const p = PARTS.get('sw:' + s.sw), ph = p?.photo;
    return `<li><b>${s.n || ''}</b><button type="button" class="shot" data-part="${esc('sw:' + s.sw)}" aria-label="${esc(s.name)}">${p ? PARTS.pic(p) : ''}</button><div><strong>${zoned ? `<i class="${s.zone || ''}" style="--c:${kc.caps?.[0] || '#fff'}"></i>` : ''}<button type="button" class="link" data-part="${esc('sw:' + s.sw)}">${esc(s.name)}</button></strong>${[...bits, ph?.by && `Photo: ${ph.by}`].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}${w.clip ? `<p class="clip">${PARTS.hear(w.clip)}</p>` : ''}</div></li>`; }).join('')}</ul>${b.clip ? `<p class="clip"><b>This board</b> ${PARTS.hear(b.clip)}</p>` : ''}
    <div class="scale">${mat(b, 8, zoned)}</div>${zoned ? '<p class="tip">Keys are coloured by switch.</p>' : ''}</section>
  ${PARTS.onBoard(b)}</div>
  <div>${group('Specs', [['Layout', sizes(b).join(', ')], ['Case', b.material], ['Plate', b.plate], ['Mount', b.mount], ['PCB', b.pcb], ['Connection', /^(Tri-mode|Wireless)/.test(b.mode || '') ? b.mode : ''], ['QMK/VIA', b.qmk], ['Mods', b.mods === 'Stock' ? '' : b.mods], ['Size', k.size], ['Front', k.front], ['Angle', k.angle], ['Weight', weight(b)], ['Battery', k.battery], ['Released', k.year], ['Got it', PRICES.sayWhen(PRICES.when(b.id))], ['List price', ASKED.rows(b.id).length ? '' : k.price]], k.note)}${ASKED.rows(b.id).length ? `<details class="fold sect"${wide}><summary>Shop prices<span>${ASKED.span(b.id)}</span></summary>${ASKED.list(b.id)}</details>` : ''}${RUNS[b.id] ? `<details class="fold sect"${wide}><summary>Group buy history</summary>${ASKED.runs(b.id)}</details>` : ''}${filesOf(b)}</div></div>
  <details class="fold cost"${open ? ' open' : ''}><summary>What I paid${PRICES.has(b.id) ? `<span>${PRICES.paid(b.id)}</span>` : ''}</summary><div class="sheet"><section>${PRICES.sheet(b.id)}</section></div></details>
  <section class="more"><h2>Similar boards</h2><div class="grid">${like(b).map(card).join('')}</div></section>`;
}

/* ---------- a photo at full size ---------- */
const view = $('photo'), big = $('photo-img'), stage = $('photo-stage');
document.addEventListener('click', e => {
  const z = e.target.closest('[data-zoom]'), img = z?.querySelector('img'); if (!img) return;
  view.classList.remove('in'); big.alt = img.alt || 'Photo'; big.onerror = () => { big.onerror = null; big.src = img.src; };
  big.src = img.src.replace(/([?&]width=)\d+/, '$11800'); $('photo-by').textContent = z.dataset.zoom; nowAt = z; for (const b of view.querySelectorAll('[data-turn]')) b.hidden = !beside(+b.dataset.turn); if (!view.open) view.showModal();
});
let nowAt = null;
const beside = d => { const s = nowAt?.closest('.slide'); return (d < 0 ? s?.previousElementSibling : s?.nextElementSibling)?.querySelector('[data-zoom]'); };
const turn = d => { const z = beside(d); if (!z) return; const g = z.closest('.gal'); slideTo(g, [...z.closest('.slides').children].indexOf(z.closest('.slide'))); z.click(); };
view.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });
let tx = null; view.addEventListener('touchstart', e => { tx = e.touches.length === 1 && !view.classList.contains('in') ? e.touches[0].clientX : null; }, { passive: true });
view.addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) turn(d < 0 ? 1 : -1); });
// Tap the photo to zoom in on that spot, tap again to fit it.
big.onclick = e => {
  const r = big.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, on = view.classList.toggle('in');
  if (on) { stage.scrollLeft = big.offsetWidth * x - stage.clientWidth / 2; stage.scrollTop = big.offsetHeight * y - stage.clientHeight / 2; }
};
view.onclick = e => { const t = e.target.closest('[data-turn]'); if (t) turn(+t.dataset.turn); else if (e.target !== big) view.close(); };
view.onclose = () => { big.onerror = null; big.removeAttribute('src'); };

/* ---------- compare ---------- */
const opts = BUILDS.map(b => `<option value="${b.id}">${esc(b.board)}</option>`).join('');
$('ca').innerHTML = $('cb').innerHTML = opts; $('ca').value = 'neo-ergo'; $('cb').value = 'dolice';
const ROWS = [['Layout', b => sizes(b).join(', ')], ['Switches', b => b.switches.map(short).join(', ')], ['Feel', b => [...new Set(b.switches.map(s => SWITCHES[s.sw]?.type && kind(SWITCHES[s.sw])).filter(Boolean))].join(', ')], ['Keycaps', capName], ['Stabs', b => STABS[b.stab]?.name || b.stabs], ['Case', b => b.material], ['Plate', b => b.plate], ['Mount', b => b.mount], ['Connection', b => b.mode], ['QMK/VIA', b => b.qmk], ['Size', b => b.kit.size], ['Weight', weight], ['Typing angle', b => b.kit.angle], ['List price', b => b.kit.price], ['Spent', b => PRICES.has(b.id) ? PRICES.paid(b.id) : '']];
function versus() {
  const a = BUILDS.find(b => b.id === $('ca').value), c = BUILDS.find(b => b.id === $('cb').value);
  $('versus').innerHTML = `<div class="two">${[a, c].map(b => `<a href="#${b.id}" aria-label="Open ${esc(b.board)}">${photo(b.photo, b.board, b)}</a>`).join('')}</div><div class="two" style="margin-top:10px">${mat(a)}${mat(c)}</div>
  <table class="vs"><tbody>${ROWS.map(([n, f]) => [n, f(a), f(c)]).filter(r => r[1] || r[2]).map(([n, x, y]) => `<tr><th colspan="2" scope="rowgroup">${n}</th></tr><tr class="${x === y ? 'same' : ''}"><td>${esc(x || 'Not listed')}</td><td>${esc(y || 'Not listed')}</td></tr>`).join('')}</tbody></table>`;
}
$('ca').onchange = $('cb').onchange = versus;
const FACETS = [['Makers', b => b.maker], ['Case material', b => b.material], ['Plate', b => b.plate], ['Mount', b => b.mount], ['Layout', sizes]].map(([n, f]) => [n, b => [f(b) || 'Not listed'].flat()]);
const facets = () => $('facets').innerHTML = FACETS.map(([n, f], i) => { const c = {}; mine().forEach(b => f(b).forEach(v => c[v] = (c[v] || 0) + 1)); const e = Object.entries(c).sort((a, b) => b[1] - a[1]);
  return `<details class="fold"><summary>${n}<span>${e.length}</span></summary>${e.map(([v, k]) => `<button type="button" data-i="${i}" data-v="${esc(v)}" style="--p:${k / e[0][1] * 100}%"><span>${esc(v)}</span><b>${k}</b></button>`).join('')}</details>`; }).join('');
$('facets').onclick = e => { const el = e.target.closest('button'); if (!el) return; st.facet = { v: el.dataset.v, get: FACETS[el.dataset.i][1] }; st.f = 'All'; $('q').value = ''; st.back = -1; list(); location.hash = 'builds'; };
$('credits').innerHTML = [...new Set([...BUILDS.flatMap(b => [b.photo, ...(b.more || [])].map(p => p?.by)), ...Object.values(KEYCAPS).map(k => k.photo?.by), ...Object.values(STABS).map(k => k.photo?.by), ...Object.values(SWITCHES).map(k => k.photo?.by)].filter(Boolean))].sort().map(x => `<li>${esc(x)}</li>`).join('');

/* ---------- light and dark ---------- */
$('theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('kb-theme', t); } catch (e) {} KBTHEME(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => KBTHEME());

/* ---------- pages ---------- */
const TABS = { builds: 'Keyboard builds', parts: 'Parts', stats: 'Compare', wishlist: 'Wish list', prices: 'Prices', timeline: 'Timeline' };
const seen = {}; // where each page was scrolled to, so going back lands in the same spot
function route(e) {
  const from = e?.oldURL && new URL(e.oldURL).hash.slice(1); if (from != null && from !== 'builds' && !BUILDS.some(x => x.id === from)) seen[from] = scrollY;
  const old = location.hash.slice(1); let h = { bakaneko65: 'bakeneko65', mad60he: 'zoom64', 'hiexa-v76': 'hiexa-v75', bbok60: 'bbox60' }[old] || old; if (h !== old) history.replaceState(null, '', '#' + h); // old links
  if (PARTS.KINDS[h]) { PARTS.show(h); h = 'parts'; }
  const b = BUILDS.find(x => x.id === h), view = b ? 'build' : TABS[h] ? h : 'builds';
  if (!$('v-builds').hidden && st.back !== -1) st.back = scrollY;
  for (const v of ['build', ...Object.keys(TABS)]) $('v-' + v).hidden = v !== view;
  for (const a of document.querySelectorAll('[data-tab]')) a.dataset.tab === (b ? 'builds' : view === 'timeline' ? 'prices' : view) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  $('fab').hidden = !['parts', 'prices', 'wishlist'].includes(view); $('theme').classList.toggle('off', !!b);
  document.title = b ? `${b.board}, keyboard builds` : TABS[view];
  if (b) { showBuild(b); scrollTo(0, 0); $('v-build').querySelector('h1').focus({ preventScroll: true }); }
  else if (view === 'builds' && st.back === -1) { st.back = 0; toList(); scrollTo(0, $('list-top').getBoundingClientRect().top + scrollY); }
  else scrollTo(0, view === 'builds' ? st.back : seen[location.hash.slice(1)] || 0);
}
addEventListener('hashchange', route);
// Tapping the page you are on goes back to its top.
document.querySelector('.top nav').addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash === (location.hash || '#builds')) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
let was = '';
PRICES.start(() => { tiles(); list(); versus(); const now = mine().map(b => b.id).join(); if (now !== was) { was = now; facets(); pick(); } PARTS.draw(); WISH.draw(); TIMELINE.draw(); const b = BUILDS.find(x => x.id === location.hash.slice(1)); if (b) showBuild(b); });
route();
}
