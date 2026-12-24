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
// A photo that fails to load is swapped for the drawing of the same board.
const photo = (p, alt, b, eager) => p ? `<span class="ph"><img src="${esc(p.src)}" alt="${esc(alt)}" data-b="${b ? b.id : ''}" ${eager ? '' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" style="${p.pos ? `object-position:${p.pos};` : ''}${p.zoom ? `scale:${p.zoom};transform-origin:${p.pos}` : ''}"></span>` : drawn(b);
const drawn = b => `<span class="ph draw">${mat(b, 15)}</span>`;
addEventListener('error', e => { const el = e.target; if (el.tagName !== 'IMG' || !el.dataset.b) return; const b = BUILDS.find(x => x.id === el.dataset.b), ph = el.closest('.ph'); if (b && ph) ph.outerHTML = drawn(b); }, true);
const credit = p => p ? `<p class="src">Photo: ${esc(p.by)}${p.note ? `. ${esc(p.note)}.` : ''}</p>` : '';

/* ---------- builds list ---------- */
const WIDTH = { TKL: 6, '75%': 5, '65%': 4, Alice: 4.5, '60%': 3, Split: 2 };
const FILTERS = [
  ['All', () => true], ...['TKL', '75%', '65%', '60%', 'Alice', 'Split'].map(s => [s, b => b.size === s]),
  ['Wireless', b => !wired(b)], ['Hall effect', isHE], ['Aluminium', b => /^Aluminium/.test(b.material)], ['Clear case', b => b.case[1] < 1]
].filter(f => BUILDS.some(f[1]));
const st = { f: 'All', facet: null, look: 'photo', back: 0 };
try { st.look = localStorage.getItem('kb-look') || 'photo'; } catch (e) {}
const words = b => [b.board, b.maker, b.colorway, b.size, b.material, b.plate, b.mount, b.pcb, b.mode, b.stabs, capName(b), b.mods, b.notes, ...b.switches.flatMap(s => [s.name, SWITCHES[s.sw]?.type, SWITCHES[s.sw]?.silent && 'silent'])].join(' ').toLowerCase();
const short = s => s.name.replace(/^Stock (?!EC)|^Krytox 205g0 lubed /, '');
const card = b => `<a class="card" href="#${b.id}">${st.look === 'photo' ? photo(b.photo, `${b.board}, ${b.colorway}`, b) : `<span class="ph draw" style="aspect-ratio:20/9">${mat(b, 9)}</span>`}
  <span class="name"><h2>${esc(b.board)}</h2><span class="size">${esc(b.size)}</span></span>
  <p>${esc(b.maker)}, ${esc(b.colorway)}</p><p>${esc(b.switches.map(short).join(', '))}</p>${PRICES.has(b.id) ? `<p class="cost">${PRICES.rp(PRICES.spent(b.id))}</p>` : ''}</a>`;

function list() {
  const q = $('q').value.toLowerCase().split(/\s+/).filter(Boolean), test = FILTERS.find(f => f[0] === st.f)[1];
  const hit = BUILDS.filter(b => test(b) && (!st.facet || st.facet.get(b) === st.facet.v) && q.every(w => words(b).includes(w)));
  const by = { no: (a, b) => a.no - b.no, name: (a, b) => a.board.localeCompare(b.board), big: (a, b) => WIDTH[b.size] - WIDTH[a.size], small: (a, b) => WIDTH[a.size] - WIDTH[b.size], heavy: (a, b) => (b.kit.weight || 0) - (a.kit.weight || 0), cost: (a, b) => PRICES.spent(b.id) - PRICES.spent(a.id) };
  $('list').innerHTML = hit.sort(by[$('sort').value]).map(card).join('');
  $('chips').innerHTML = (st.facet ? `<button type="button" data-x aria-pressed="true">${esc(st.facet.v)} ×</button>` : '') + FILTERS.map(([n, t]) => `<button type="button" data-f="${n}" aria-pressed="${n === st.f && !st.facet}">${n}<span>${BUILDS.filter(t).length}</span></button>`).join('');
  $('count').textContent = hit.length === N ? `All ${N} boards` : `${hit.length} of ${N} boards`;
  if ($('sort').value === 'heavy') $('count').textContent += '. Boards with no listed weight come last.';
  if ($('sort').value === 'cost') $('count').textContent += '. Boards with no price come last.';
  $('none').hidden = hit.length > 0;
  for (const el of $('look').children) el.setAttribute('aria-pressed', el.dataset.v === st.look);
}
$('q').oninput = $('sort').onchange = list;
$('chips').onclick = e => { const el = e.target.closest('button'); if (!el) return; st.facet = null; if (el.dataset.f) st.f = el.dataset.f; const x = $('chips').scrollLeft; list(); $('chips').scrollLeft = x; };
$('look').onclick = e => { const v = e.target.dataset.v; if (!v) return; st.look = v; try { localStorage.setItem('kb-look', v); } catch (e) {} list(); };
$('reset').onclick = () => { st.f = 'All'; st.facet = null; $('q').value = ''; list(); };

let cur = Math.floor(Math.random() * N);
function pick() {
  const b = BUILDS[cur];
  $('pick').href = '#' + b.id;
  $('pick').innerHTML = `${photo(b.photo, `${b.board}, ${b.colorway}`, b, true)}<span class="cap"><b>${esc(b.board)}</b><span>${esc(capName(b))}</span></span>`;
}
$('again').onclick = () => { cur = (cur + 1 + Math.floor(Math.random() * (N - 1))) % N; pick(); };
const have = new Map(SUPPLY.map(s => [s.sw, s.qty]));
const tiles = () => $('tiles').innerHTML = [['boards', N], ['switches installed', sum(BUILDS.map(b => b.total)).toLocaleString('en')], ['loose switches', sum(SUPPLY.map(s => s.qty))], PRICES.any() ? ['spent so far', PRICES.short(PRICES.all())] : ['makers', new Set(BUILDS.map(b => b.maker)).size]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

/* ---------- one build ---------- */
const kind = w => w.silent ? `Silent ${w.type.toLowerCase()}` : w.type;
const feel = w => [kind(w), w.act && `${w.act} g to press`, w.bottom && `${w.bottom} g at the bottom`, w.travel && `${mm(w.travel)} mm travel`].filter(Boolean).join(', ');
const group = (title, rows, tip) => { rows = rows.filter(r => r[1]); return rows.length ? `<section><h2>${title}</h2><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${tip ? `<p class="tip">${esc(tip)}</p>` : ''}</section>` : ''; };
const like = b => BUILDS.filter(x => x !== b).map(x => [x, (x.size === b.size) * 3 + (x.maker === b.maker) * 2 + (x.mount === b.mount) + (x.material === b.material) + (isHE(x) && isHE(b)) * 3]).sort((a, c) => c[1] - a[1]).slice(0, 3).map(x => x[0]);

function showBuild(b) {
  const prev = BUILDS[(b.no + N - 2) % N], next = BUILDS[b.no % N], zoned = b.switches.some(s => s.zone), k = b.kit, kc = caps(b);
  const key = [['Layout', b.size], ['Switches', b.total || ''], ['Connection', wired(b) ? 'Wired' : 'Bluetooth, 2.4GHz, wired'], ['Weight', weight(b)], ['Typing angle', k.angle], ['Released', k.year], ['Spent', PRICES.has(b.id) ? PRICES.rp(PRICES.spent(b.id)) : '']].filter(r => r[1]);
  $('v-build').innerHTML = `<div class="bar"><a href="#builds">All builds</a><div><a href="#${prev.id}" aria-label="Previous build, ${esc(prev.board)}">Previous</a><a href="#${next.id}" aria-label="Next build, ${esc(next.board)}">Next</a></div></div>
  <div class="show"><div>${photo(b.photo, `${b.board}, ${b.colorway}`, b, true)}${credit(b.photo)}</div>
  <div><h1 tabindex="-1">${esc(b.board)}</h1><p class="sub">${esc(b.maker)}, ${esc(b.colorway)}</p>${b.about ? `<p class="about">${esc(b.about)}</p>` : ''}${b.notes ? `<p class="my">${esc(b.notes)}</p>` : ''}
  <dl class="key">${key.map(([a, v]) => `<div><dt>${a}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div>
  <div class="sheet"><div><section><h2>Switches</h2><ul class="sw">${b.switches.map(s => {
    const w = SWITCHES[s.sw] || {}, bits = [feel(w), w.note, [s.where && `On the ${s.where}`, have.has(s.sw) && `${have.get(s.sw)}\u00a0spare`].filter(Boolean).join(', ')].filter(Boolean);
    return `<li><b>${s.n || ''}</b><div><strong>${zoned ? `<i class="${s.zone || ''}" style="--c:${kc.caps?.[0] || '#fff'}"></i>` : ''}${esc(s.name)}</strong>${bits.map(x => `<small>${esc(x)}</small>`).join('')}</div></li>`; }).join('')}</ul></section>
  <section class="draws"><h2>Drawn to scale</h2><div style="margin-top:14px">${mat(b, 8, zoned)}</div><p class="tip">${zoned ? 'Keys are coloured by switch.' : kc.caps ? 'Keys use the colours of the keycap set.' : 'One square is one key.'}</p></section>
  ${group('Electronics', [['PCB', b.pcb], ['Connection', b.mode], ['QMK/VIA', b.qmk], ['Battery', k.battery]])}
  ${group('The kit', [['Size', k.size], ['Front height', k.front], ['Shop price', k.price]], k.note)}</div>
  <div><section class="kc"><h2>Keycaps</h2>${kc.photo ? `<div style="margin-top:14px">${photo(kc.photo, capName(b), b)}</div>` : ''}<strong>${esc(capName(b))}</strong>${kc.note ? `<p>${esc(kc.note)}</p>` : ''}${credit(kc.photo)}</section>
  ${group('Case and feel', [['Material', b.material], ['Colorway', b.colorway], ['Plate', b.plate], ['Mount', b.mount], ['Stabilizers', b.stabs], ['Mods', b.mods]])}
  <section><h2>Price</h2>${PRICES.sheet(b.id)}</section></div></div>
  <section class="more"><h2>Similar boards</h2><div class="grid">${like(b).map(card).join('')}</div></section>`;
}

/* ---------- switches ---------- */
const FITS = [['TKL', 87], ['75%', 81], ['65%', 67], ['60%', 61]];
const usedIn = k => BUILDS.filter(b => b.switches.some(s => s.sw === k));
const ALL = Object.entries(SWITCHES).map(([k, w]) => ({ k, ...w, qty: have.get(k) || 0, used: usedIn(k), full: k === 'Mad60HE stock' ? k : k.startsWith(w.maker) ? k : `${w.maker} ${k}` }));
const TYPES = ['All', 'On hand', 'Silent', ...new Set(ALL.map(s => s.type).filter(Boolean))];
let swf = 'On hand';
function stock() {
  const most = Math.max(...ALL.map(s => s.qty)), kg = s => s.bottom || s.act || 0;
  const by = { qty: (a, b) => b.qty - a.qty, light: (a, b) => (kg(a) || 999) - (kg(b) || 999), heavy: (a, b) => kg(b) - kg(a), name: (a, b) => a.full.localeCompare(b.full) }[$('sw-sort').value];
  const match = (s, f) => f === 'All' || (f === 'On hand' ? s.qty > 0 : f === 'Silent' ? s.silent : s.type === f);
  $('sw-chips').innerHTML = TYPES.map(t => `<button type="button" data-t="${esc(t)}" aria-pressed="${t === swf}">${esc(t)}<span>${ALL.filter(s => match(s, t)).length}</span></button>`).join('');
  $('stock').innerHTML = ALL.filter(s => match(s, swf)).sort(by).map(s => {
    const fit = FITS.find(f => s.qty >= f[1]), on = s.used.map(b => `<a href="#${b.id}">${esc(b.board)}</a>`).join(', ');
    return `<li class="${fit ? 'full' : ''}">${s.qty ? `<b>${s.qty}</b>` : '<b class="no">none spare</b>'}<div><strong>${esc(s.full)}</strong><p>${esc(feel(s) || 'Type not noted yet')}</p>${s.note ? `<p>${esc(s.note)}</p>` : ''}${fit ? `<p><em>Enough for a ${fit[0]}</em></p>` : ''}${on ? `<p>On ${on}</p>` : ''}</div>${s.qty ? `<div class="meter"><span style="width:${s.qty / most * 100}%"></span></div>` : ''}</li>`; }).join('');
}
$('sw-chips').onclick = e => { const el = e.target.closest('button'); if (el) { swf = el.dataset.t; stock(); } };
$('sw-sort').onchange = stock;
$('sw-lead').textContent = `${sum(SUPPLY.map(s => s.qty))} loose switches of ${SUPPLY.length} kinds. ${SUPPLY.filter(s => s.qty >= 61).length} of them can fill a whole board.`;

/* ---------- keycaps ---------- */
$('kc-lead').textContent = `${Object.keys(KEYCAPS).length} sets, one on each board.`;
$('caps').innerHTML = Object.entries(KEYCAPS).map(([k, c]) => { const b = BUILDS.find(x => x.keycaps === k); if (!b) return '';
  return `<a class="card" href="#${b.id}">${photo(c.photo, c.name || k, b)}<span class="name"><h2>${esc(c.name || k)}</h2></span>${c.note ? `<p>${esc(c.note)}</p>` : ''}<p>On ${esc(b.board)}</p>${credit(c.photo)}</a>`; }).join('');

/* ---------- compare ---------- */
const opts = BUILDS.map(b => `<option value="${b.id}">${esc(b.board)}</option>`).join('');
$('ca').innerHTML = $('cb').innerHTML = opts; $('ca').value = 'gem80'; $('cb').value = 'polygon-7';
const ROWS = [['Layout', b => b.size], ['Switches', b => b.switches.map(short).join(', ')], ['Feel', b => [...new Set(b.switches.map(s => SWITCHES[s.sw]?.type && kind(SWITCHES[s.sw])).filter(Boolean))].join(', ')], ['Keycaps', capName], ['Case', b => b.material], ['Plate', b => b.plate], ['Mount', b => b.mount], ['Connection', b => b.mode], ['QMK/VIA', b => b.qmk], ['Size', b => b.kit.size], ['Weight', weight], ['Typing angle', b => b.kit.angle], ['Shop price', b => b.kit.price], ['Spent', b => PRICES.has(b.id) ? PRICES.rp(PRICES.spent(b.id)) : '']];
function versus() {
  const a = BUILDS.find(b => b.id === $('ca').value), c = BUILDS.find(b => b.id === $('cb').value);
  $('versus').innerHTML = `<div class="two">${[a, c].map(b => `<a href="#${b.id}" aria-label="Open ${esc(b.board)}">${photo(b.photo, b.board, b)}</a>`).join('')}</div><div class="two" style="margin-top:10px">${mat(a)}${mat(c)}</div>
  <table class="vs"><tbody>${ROWS.map(([n, f]) => [n, f(a), f(c)]).filter(r => r[1] || r[2]).map(([n, x, y]) => `<tr><th colspan="2" scope="rowgroup">${n}</th></tr><tr class="${x === y ? 'same' : ''}"><td>${esc(x || 'Not listed')}</td><td>${esc(y || 'Not listed')}</td></tr>`).join('')}</tbody></table>`;
}
$('ca').onchange = $('cb').onchange = versus;
const FACETS = [['Makers', b => b.maker], ['Case material', b => b.material], ['Plate', b => b.plate], ['Mount', b => b.mount], ['Layout', b => b.size], ['Connection', b => wired(b) ? 'Wired' : 'Wireless and wired']];
$('facets').innerHTML = FACETS.map(([n, f], i) => { const c = {}; BUILDS.forEach(b => c[f(b)] = (c[f(b)] || 0) + 1); const e = Object.entries(c).sort((a, b) => b[1] - a[1]);
  return `<div><h3>${n}</h3>${e.map(([v, k]) => `<button type="button" data-i="${i}" data-v="${esc(v)}" style="--p:${k / e[0][1] * 100}%"><span>${esc(v)}</span><b>${k}</b></button>`).join('')}</div>`; }).join('');
$('facets').onclick = e => { const el = e.target.closest('button'); if (!el) return; st.facet = { v: el.dataset.v, get: FACETS[el.dataset.i][1] }; st.f = 'All'; $('q').value = ''; st.back = -1; list(); location.hash = 'builds'; };
$('credits').innerHTML = [...new Set([...BUILDS.map(b => b.photo?.by), ...Object.values(KEYCAPS).map(k => k.photo?.by)].filter(Boolean))].sort().map(x => `<li>${esc(x)}</li>`).join('');

/* ---------- pages ---------- */
const TABS = { builds: 'Keyboard builds', switches: 'Switches', keycaps: 'Keycaps', stats: 'Compare', prices: 'Prices' };
function route() {
  let h = location.hash.slice(1); if (h === 'bakaneko65') h = 'bakeneko65';
  const b = BUILDS.find(x => x.id === h), view = b ? 'build' : TABS[h] ? h : 'builds';
  if (!$('v-builds').hidden && st.back !== -1) st.back = scrollY;
  for (const v of ['build', ...Object.keys(TABS)]) $('v-' + v).hidden = v !== view;
  for (const a of document.querySelectorAll('[data-tab]')) a.dataset.tab === (b ? 'builds' : view) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  document.title = b ? `${b.board}, keyboard builds` : TABS[view];
  if (b) { showBuild(b); scrollTo(0, 0); $('v-build').querySelector('h1').focus({ preventScroll: true }); }
  else if (view === 'builds' && st.back === -1) { st.back = 0; $('chips').scrollIntoView(); }
  else scrollTo(0, view === 'builds' ? st.back : 0);
}
addEventListener('hashchange', route);
PRICES.start(() => { tiles(); list(); versus(); const b = BUILDS.find(x => x.id === location.hash.slice(1)); if (b) showBuild(b); });
pick(); stock(); route();
}
