{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const sum = a => a.reduce((t, n) => t + n, 0);
const N = BUILDS.length;
BUILDS.forEach((b, i) => { b.no = i + 1; b.kit ||= {}; b.total = sum(b.switches.map(s => s.n || 0)); });
const caps = b => KEYCAPS[b.keycaps] || {};
const capName = b => caps(b).name || b.keycaps;
const wired = b => b.mode === 'Wired';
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
addEventListener('error', e => { const el = e.target; if (el.tagName !== 'IMG') return; if (el.dataset.p) { el.outerHTML = PARTS.icon(el.dataset.p, el.dataset.t); return; } if (!el.dataset.b) return; const b = BUILDS.find(x => x.id === el.dataset.b), ph = el.closest('.ph'); if (b && ph) { if (ph.nextElementSibling?.className === 'src') ph.nextElementSibling.remove(); ph.outerHTML = drawn(b); } }, true);
const credit = p => p ? `<p class="src">Photo: ${esc(p.by)}${p.note ? `. ${esc(p.note)}.` : ''}</p>` : '';

/* ---------- builds list ---------- */
const WIDTH = { TKL: 6, '75%': 5, '65%': 4, Alice: 4.5, '60%': 3, Split: 2 };
const FILTERS = [
  ['All', () => true], ...['TKL', '75%', '65%', '60%', 'Alice', 'Split'].map(s => [s, b => b.size === s]),
  ['Wireless', b => !wired(b)], ['Hall effect', isHE]
].filter(f => BUILDS.some(f[1]));
const st = { f: 'All', facet: null, back: 0 };
const words = b => [b.board, b.maker, b.colorway, b.size, b.material, b.plate, b.mount, b.pcb, b.mode, b.stabs, capName(b), b.mods, b.notes, ...b.switches.flatMap(s => [s.name, SWITCHES[s.sw]?.type, SWITCHES[s.sw]?.silent && 'silent'])].join(' ').toLowerCase();
const short = s => s.name.replace(/^Stock (?!EC)|^Krytox 205g0 lubed /, '');
// What is on the board, said in one line: "Gateron Ink Red with GMK Dots".
const inside = b => { const sw = b.switches.map(short).join(', ').replace(/, (?=[^,]*$)/, ' and '), kc = b.keycaps && b.keycaps !== 'Stock' ? capName(b) : ''; return sw || kc ? `<p class="parts">${esc(sw && kc ? `${sw} with ${kc}` : sw || kc)}</p>` : ''; };
const card = b => `<a class="card" href="#${b.id}">${photo(b.photo, `${b.board}, ${b.colorway}`, b)}<span class="name"><h2>${esc(b.board)}</h2><span class="size">${esc(b.size)}</span></span><p>${esc(b.maker)}, ${esc(b.colorway)}</p>${inside(b)}${$('sort').value === 'cost' && PRICES.has(b.id) ? `<p class="cost">${PRICES.rp(PRICES.spent(b.id))}</p>` : ''}</a>`;

function list() {
  const q = $('q').value.toLowerCase().split(/\s+/).filter(Boolean), test = FILTERS.find(f => f[0] === st.f)[1];
  const hit = BUILDS.filter(b => test(b) && (!st.facet || st.facet.get(b) === st.facet.v) && q.every(w => words(b).includes(w)));
  const by = { no: (a, b) => a.no - b.no, name: (a, b) => a.board.localeCompare(b.board), big: (a, b) => WIDTH[b.size] - WIDTH[a.size], small: (a, b) => WIDTH[a.size] - WIDTH[b.size], heavy: (a, b) => (b.kit.weight || 0) - (a.kit.weight || 0), cost: (a, b) => PRICES.spent(b.id) - PRICES.spent(a.id) };
  $('list').innerHTML = hit.sort(by[$('sort').value]).map(card).join('');
  $('chips').innerHTML = (st.facet ? `<button type="button" data-x aria-pressed="true">${esc(st.facet.v)} ×</button>` : '') + FILTERS.map(([n, t]) => `<button type="button" data-f="${n}" aria-pressed="${n === st.f && !st.facet}">${n}<span>${BUILDS.filter(t).length}</span></button>`).join('');
  $('count').textContent = hit.length === N ? '' : `${hit.length} of ${N} boards`;
  if ($('sort').value === 'heavy') $('count').textContent = 'Boards with no listed weight come last.';
  if ($('sort').value === 'cost') $('count').textContent = 'Boards with no price come last.';
  $('none').hidden = hit.length > 0;
}
$('q').oninput = $('sort').onchange = list;
$('chips').onclick = e => { const el = e.target.closest('button'); if (!el) return; st.facet = null; if (el.dataset.f) st.f = el.dataset.f; const x = $('chips').scrollLeft; list(); $('chips').scrollLeft = x; };
$('reset').onclick = () => { st.f = 'All'; st.facet = null; $('q').value = ''; list(); };

const tiles = () => { $('sum').textContent = `${N} boards, ${sum(BUILDS.map(b => b.total)).toLocaleString('en')} switches installed and ${sum(PARTS.all().filter(p => p.kind === 'switches').map(p => p.qty))} loose.${PRICES.any() ? ` ${PRICES.short(PRICES.all())} spent so far.` : ''}`; };

/* ---------- the board you can type on ---------- */
const touch = matchMedia('(pointer: coarse)').matches, playable = BUILDS.filter(b => CODES[b.layout]);
// Small boards first on phones, so the keys are big enough to tap.
const pool = touch ? playable.filter(b => ['60%', 'Split', '65%'].includes(b.size)) : playable;
let cur = Math.floor(Math.random() * pool.length), chars = 0, t0 = 0, last = 0;
function pick() {
  const b = pool[cur];
  $('live').innerHTML = drawBoard(b, 0, 0, false, caps(b).caps, caps(b).blank ? 'blank' : 'print');
  $('live-name').href = '#' + b.id; $('live-name').textContent = b.board; $('live-hint').textContent = touch ? 'Tap the keys' : 'Type on your keyboard'; $('wpm').textContent = 0; chars = 0; t0 = 0;
}
$('again').onclick = () => { cur = (cur + 1) % pool.length; pick(); };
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
const like = b => BUILDS.filter(x => x !== b).map(x => [x, (x.size === b.size) * 3 + (x.maker === b.maker) * 2 + (!!x.mount && x.mount === b.mount) + (x.material === b.material) + (isHE(x) && isHE(b)) * 3]).sort((a, c) => c[1] - a[1]).slice(0, 3).map(x => x[0]);

function showBuild(b) {
  const prev = BUILDS[(b.no + N - 2) % N], next = BUILDS[b.no % N], zoned = b.switches.some(s => s.zone), k = b.kit, kc = caps(b), open = $('v-build').querySelector('.fold')?.open;
  $('v-build').innerHTML = `<div class="bar"><a href="#builds">All builds</a><div><a href="#${prev.id}" aria-label="Previous build, ${esc(prev.board)}">Previous</a><a href="#${next.id}" aria-label="Next build, ${esc(next.board)}">Next</a></div></div>
  <div class="show"><div>${photo(b.photo, `${b.board}, ${b.colorway}`, b, true)}${credit(b.photo)}</div>
  <div><h1 tabindex="-1">${esc(b.board)}</h1><p class="sub">${esc(b.maker)}, ${esc(b.colorway)}</p>${b.about ? `<p class="about">${esc(b.about)}</p>` : ''}${b.notes ? `<p class="my">${esc(b.notes)}.</p>` : ''}${says(b.alex)}</div></div>
  <div class="sheet"><div><section><h2>Switches</h2>${b.switches.length ? '' : '<p class="tip">Not noted yet. The box label says which.</p>'}<ul class="sw">${b.switches.map(s => {
    const w = SWITCHES[s.sw] || {}, spare = PARTS.spare('sw:' + s.sw), bits = [feel(w), [s.where && `On the ${s.where}`, spare > 0 && `${spare}\u00a0spare`].filter(Boolean).join(', ')].filter(Boolean);
    return `<li><b>${s.n || ''}</b><div><strong>${zoned ? `<i class="${s.zone || ''}" style="--c:${kc.caps?.[0] || '#fff'}"></i>` : ''}<button type="button" class="link" data-part="${esc('sw:' + s.sw)}">${esc(s.name)}</button></strong>${bits.map(x => `<small>${esc(x)}</small>`).join('')}</div></li>`; }).join('')}</ul>
    <div class="scale">${mat(b, 8, zoned)}</div>${zoned ? '<p class="tip">Keys are coloured by switch.</p>' : ''}</section>
  ${PARTS.onBoard(b)}</div>
  <div>${group('Specs', [['Layout', b.size], ['Case', b.material], ['Plate', b.plate], ['Mount', b.mount], ['PCB', b.pcb], ['Connection', b.mode], ['QMK/VIA', b.qmk], ['Mods', b.mods === 'Stock' ? '' : b.mods], ['Size', k.size], ['Front', k.front], ['Angle', k.angle], ['Weight', weight(b)], ['Battery', k.battery], ['Released', k.year], ['Shop price', k.price]], k.note)}</div></div>
  <details class="fold"${open ? ' open' : ''}><summary>Price${PRICES.has(b.id) ? `<span>${PRICES.rp(PRICES.spent(b.id))}</span>` : ''}</summary><div class="sheet"><section>${PRICES.sheet(b.id)}</section></div></details>
  <section class="more"><h2>Similar boards</h2><div class="grid">${like(b).map(card).join('')}</div></section>`;
}

/* ---------- compare ---------- */
const opts = BUILDS.map(b => `<option value="${b.id}">${esc(b.board)}</option>`).join('');
$('ca').innerHTML = $('cb').innerHTML = opts; $('ca').value = 'gem80'; $('cb').value = 'polygon-7';
const ROWS = [['Layout', b => b.size], ['Switches', b => b.switches.map(short).join(', ')], ['Feel', b => [...new Set(b.switches.map(s => SWITCHES[s.sw]?.type && kind(SWITCHES[s.sw])).filter(Boolean))].join(', ')], ['Keycaps', capName], ['Stabs', b => STABS[b.stab]?.name || b.stabs], ['Case', b => b.material], ['Plate', b => b.plate], ['Mount', b => b.mount], ['Connection', b => b.mode], ['QMK/VIA', b => b.qmk], ['Size', b => b.kit.size], ['Weight', weight], ['Typing angle', b => b.kit.angle], ['Shop price', b => b.kit.price], ['Spent', b => PRICES.has(b.id) ? PRICES.rp(PRICES.spent(b.id)) : '']];
function versus() {
  const a = BUILDS.find(b => b.id === $('ca').value), c = BUILDS.find(b => b.id === $('cb').value);
  $('versus').innerHTML = `<div class="two">${[a, c].map(b => `<a href="#${b.id}" aria-label="Open ${esc(b.board)}">${photo(b.photo, b.board, b)}</a>`).join('')}</div><div class="two" style="margin-top:10px">${mat(a)}${mat(c)}</div>
  <table class="vs"><tbody>${ROWS.map(([n, f]) => [n, f(a), f(c)]).filter(r => r[1] || r[2]).map(([n, x, y]) => `<tr><th colspan="2" scope="rowgroup">${n}</th></tr><tr class="${x === y ? 'same' : ''}"><td>${esc(x || 'Not listed')}</td><td>${esc(y || 'Not listed')}</td></tr>`).join('')}</tbody></table>`;
}
$('ca').onchange = $('cb').onchange = versus;
const FACETS = [['Makers', b => b.maker], ['Case material', b => b.material], ['Plate', b => b.plate], ['Mount', b => b.mount], ['Layout', b => b.size], ['Connection', b => wired(b) ? 'Wired' : 'Wireless and wired']].map(([n, f]) => [n, b => f(b) || 'Not listed']);
$('facets').innerHTML = FACETS.map(([n, f], i) => { const c = {}; BUILDS.forEach(b => c[f(b)] = (c[f(b)] || 0) + 1); const e = Object.entries(c).sort((a, b) => b[1] - a[1]);
  return `<details class="fold"><summary>${n}<span>${e.length}</span></summary>${e.map(([v, k]) => `<button type="button" data-i="${i}" data-v="${esc(v)}" style="--p:${k / e[0][1] * 100}%"><span>${esc(v)}</span><b>${k}</b></button>`).join('')}</details>`; }).join('');
$('facets').onclick = e => { const el = e.target.closest('button'); if (!el) return; st.facet = { v: el.dataset.v, get: FACETS[el.dataset.i][1] }; st.f = 'All'; $('q').value = ''; st.back = -1; list(); location.hash = 'builds'; };
$('credits').innerHTML = [...new Set([...BUILDS.map(b => b.photo?.by), ...Object.values(KEYCAPS).map(k => k.photo?.by), ...Object.values(STABS).map(k => k.photo?.by)].filter(Boolean))].sort().map(x => `<li>${esc(x)}</li>`).join('');

/* ---------- pages ---------- */
const TABS = { builds: 'Keyboard builds', parts: 'Parts', stats: 'Compare', prices: 'Prices' };
function route() {
  let h = location.hash.slice(1); h = { bakaneko65: 'bakeneko65', mad60he: 'zoom64' }[h] || h; // old links
  if (PARTS.KINDS[h]) { PARTS.show(h); h = 'parts'; }
  const b = BUILDS.find(x => x.id === h), view = b ? 'build' : TABS[h] ? h : 'builds';
  if (!$('v-builds').hidden && st.back !== -1) st.back = scrollY;
  for (const v of ['build', ...Object.keys(TABS)]) $('v-' + v).hidden = v !== view;
  for (const a of document.querySelectorAll('[data-tab]')) a.dataset.tab === (b ? 'builds' : view) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  $('fab').hidden = !['parts', 'prices'].includes(view);
  document.title = b ? `${b.board}, keyboard builds` : TABS[view];
  if (b) { showBuild(b); scrollTo(0, 0); $('v-build').querySelector('h1').focus({ preventScroll: true }); }
  else if (view === 'builds' && st.back === -1) { st.back = 0; $('chips').scrollIntoView(); }
  else scrollTo(0, view === 'builds' ? st.back : 0);
}
addEventListener('hashchange', route);
PRICES.start(() => { tiles(); list(); versus(); PARTS.draw(); const b = BUILDS.find(x => x.id === location.hash.slice(1)); if (b) showBuild(b); });
pick(); route();
}
