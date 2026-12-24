/* Draws each layout as SVG. All sizes are in key units (1u = one letter key). */
const LAYOUTS = (() => {
  const ones = n => Array(n).fill(1);
  // A row is a list of key widths. A negative number is a gap. {z} tags the keys after it with a zone.
  const rows = (list, x0 = 0) => list.flatMap(([y, ...ws]) => {
    let x = x0, z = '';
    return ws.flat().flatMap(w => {
      if (w.z !== undefined) { z = w.z; return []; }
      if (w < 0) { x -= w; return []; }
      const k = { x, y, w, z }; x += w; return [k];
    });
  });
  const turn = (keys, ox, oy, r) => keys.map(k => ({ ...k, ox, oy, r }));
  const nav = { z: 'nav' }, frow = { z: 'frow' };
  const top = [ones(13), 2], q = [1.5, ones(12), 1.5], a = [1.75, ones(11), 2.25], mods = [1.25, 1.25, 1.25, 6.25];

  const corneHalf = () => {
    const drop = [.37, .37, .12, 0, .12, .24], keys = [];
    drop.forEach((d, x) => [0, 1, 2].forEach(r => keys.push({ x, y: r + d, w: 1 })));
    return [...keys, { x: 3.5, y: 3.18, w: 1 }, ...turn([{ x: 0, y: 0, w: 1 }], 4.62, 3.2, 14), ...turn([{ x: 0, y: -.25, w: 1, h: 1.5 }], 5.68, 3.5, 26)];
  };
  const flip = (keys, W) => keys.map(k => k.r ? { ...k, x: -k.x - k.w, ox: W - k.ox, r: -k.r } : { ...k, x: W - k.x - k.w });
  const aliceInner = turn(rows([[0, ones(5)], [1, -.4, ones(4)], [2, -.65, ones(4)], [3, -1.1, ones(4)], [4, -.9, 1.5, 2, 1.25]]), 3.75, -.35, 11);

  return {
    tkl: { keys: rows([[0, frow, 1, -1, ones(4), -.5, ones(4), -.5, ones(4), -.25, ones(3)], [1.25, ...top, -.25, nav, ones(3)], [2.25, ...q, -.25, nav, ones(3)],
      [3.25, ...a], [4.25, 2.25, ones(10), 2.75, -1.25, nav, 1], [5.25, ...mods, ones(4).map(() => 1.25), -.25, nav, ones(3)]]) },
    75: { keys: rows([[0, 1, -.25, ones(4), -.25, ones(4), -.25, ones(4)], [1.25, ...top, -.25, 1], [2.25, ...q, -.25, 1], [3.25, ...a, -.25, 1],
      [4.25, 2.25, ones(10), 1.75, 1, -.25, 1], [5.25, ...mods, ones(5), -.25, 1]]) },
    65: { keys: rows([[0, ...top, 1], [1, ...q, 1], [2, ...a, 1], [3, 2.25, ones(10), 1.75, 1, 1], [4, ...mods, 1.25, 1.25, -.5, ones(3)]]) },
    poly: { keys: rows([[0, 1, -.25, ...top, -.25, 1], [1, 1, -.25, ...q, -.25, 1], [2, 1, -.25, ...a, -.25, 1], [3, -1.25, 2.25, ones(10), 1.75, 1],
      [4, -1.25, ...mods, 1.25, 1.25, -.5, ones(3)]]) },
    60: { keys: rows([[0, ...top], [1, ...q], [2, ...a], [3, 2.25, ones(10), 2.75], [4, ...mods, ones(4).map(() => 1.25)]]) },
    hhkb: { keys: rows([[0, ones(15)], [1, ...q], [2, ...a], [3, 2.25, ones(10), 1.75, 1], [4, -1.5, 1, 1.5, 7, 1.5, 1]]), box: [0, 0, 15, 5] },
    katana: { keys: rows([[0, ones(15)], [1, 1.5, ones(5), 1, 1, ones(5), 1.5], [2, 1.75, ones(5), 1.5, ones(5), 1.75], [3, 2, ones(5), 1, ones(5), 2],
      [4, 1.25, 1.25, 1.25, 2.25, 1, 1, 1, 2.25, 1.25, 1.25, 1.25]]) },
    alice: { hull: true, keys: [
      ...rows([[.25, 1, -.25, 1, 1], [1.25, -1, 1.5, 1], [2.25, -.75, 1.75, 1], [3.25, -.5, 2.25, 1], [4.25, -.5, 1.5]]),
      ...aliceInner, ...flip(aliceInner, 18.6),
      ...rows([[.25, -15.35, 2, -.25, 1], [1.25, -15.1, 1, 1.5, 1], [2.25, -15.1, 2.25, -.25, 1], [3.25, -14.85, 1.75, 1], [4.25, -15.6, ones(3)]])] },
    corne: { wrap: true, keys: [...corneHalf(), ...flip(corneHalf(), 16)] }
  };
})();

const corners = k => {
  const h = k.h || 1, t = (k.r || 0) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), ox = k.ox || 0, oy = k.oy || 0;
  return [[k.x, k.y], [k.x + k.w, k.y], [k.x + k.w, k.y + h], [k.x, k.y + h]].map(([x, y]) => [ox + x * c - y * s, oy + x * s + y * c]);
};
const hullOf = pts => {
  pts = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = ps => { const o = []; for (const p of ps) { while (o.length > 1) { const [a, b] = o.slice(-2);
    if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) o.pop(); else break; } o.push(p); } o.pop(); return o; };
  return [...half(pts), ...half(pts.reverse())];
};

/* The board sits on a mat of W x H squares, lined up with the grid. */
function drawBoard(b, W, H, zones, caps) {
  const L = LAYOUTS[b.layout], pts = L.box ? [[L.box[0], L.box[1]], [L.box[2], L.box[3]]] : L.keys.flatMap(corners);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const dx = (L.hull ? (W - w) / 2 : Math.max(1, Math.round((W - w) / 2))) - x0, dy = Math.round((H - h) / 2 * 2) / 2 - y0;
  const [col, op] = b.case, f = n => +n.toFixed(3), P = .42;
  const at = k => k.r ? ` transform="translate(${f(k.ox)} ${f(k.oy)}) rotate(${k.r})"` : '';
  const shape = () => L.wrap ? L.keys.map(k => `<rect x="${f(k.x)}" y="${f(k.y)}" width="${k.w}" height="${k.h || 1}"${at(k)}/>`).join('')
    : L.hull ? `<path d="M${hullOf(pts).map(p => p.map(f).join(' ')).join('L')}Z"/>` : `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}"/>`;
  const body = (fill, extra = '') => `<g fill="${fill}" stroke="${fill}" stroke-width="${P * 2}" stroke-linejoin="round" ${extra}>${shape()}</g>`;
  const grain = b.wood ? `<g stroke="#5b3318" stroke-width=".05" fill="none" opacity=".7">${[-.28, -.12].map(y => `<path d="M-.3 ${y}q4 .12 8 0t7.6 0M-.3 ${5.2 + y * -.3}q5 -.1 9 0t6.6 0"/>`).join('')}</g>` : '';
  const keys = L.keys.map(k => {
    const kh = k.h || 1, mod = k.w !== 1 && k.w < 6, z = zones && k.z;
    const accent = k === L.keys[0] || (k.w === 2.25 && k.x > 10);
    const c = !z && caps ? (accent ? caps[2] : mod ? caps[1] : caps[0]) : '';
    return `<g${at(k)}${z ? ` class="${z}"` : c ? ` style="--c:${c}" class="own"` : mod ? ' class="mod"' : ''}><rect class="s" x="${f(k.x + .035)}" y="${f(k.y + .035)}" width="${f(k.w - .07)}" height="${f(kh - .07)}" rx=".13"/><rect class="t" x="${f(k.x + .15)}" y="${f(k.y + .08)}" width="${f(k.w - .3)}" height="${f(kh - .32)}" rx=".11"/></g>`;
  }).join('');
  return `<svg class="board" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g transform="translate(${f(dx)} ${f(dy)})">
    <g transform="translate(.1 .2)" opacity="${op < 1 ? .16 : .3}">${body('#04201a')}</g>
    ${body(col, `opacity="${op}"`)}${grain}${keys}</g></svg>`;
}
