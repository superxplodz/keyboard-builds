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
  const nav = { z: 'nav' }, frow = { z: 'frow' }, long = { z: 'long' }, rest = { z: '' };
  const top = [ones(13), 2], q = [1.5, ones(12), 1.5], a = [1.75, ones(11), 2.25], mods = [1.25, 1.25, 1.25, 6.25];

  // Both TKLs here have an F13 key. They only differ in the bottom row.
  const tkl = low => [[0, frow, 1, -.25, ones(4), -.25, ones(4), -.25, ones(4), -.25, 1, -.25, ones(3)], [1.25, ...top, -.25, nav, ones(3)], [2.25, ...q, -.25, nav, ones(3)],
    [3.25, ...a], [4.25, 2.25, ones(10), 2.75, -1.25, nav, 1], [5.25, ...low, -.25, nav, ones(3)]];

  const corneHalf = () => {
    const drop = [.37, .37, .12, 0, .12, .24], keys = [];
    drop.forEach((d, x) => [0, 1, 2].forEach(r => keys.push({ x, y: r + d, w: 1 })));
    return [...keys, { x: 3.5, y: 3.18, w: 1 }, ...turn([{ x: 0, y: 0, w: 1 }], 4.62, 3.2, 14), ...turn([{ x: 0, y: -.25, w: 1, h: 1.5 }], 5.68, 3.5, 26)];
  };
  const flip = (keys, W) => keys.map(k => k.r ? { ...k, x: -k.x - k.w, ox: W - k.ox, r: -k.r } : { ...k, x: W - k.x - k.w });

  return {
    tkl: { keys: rows(tkl([...mods, ones(4).map(() => 1.25)])) },
    tkl7: { keys: rows(tkl([1.5, 1, 1.5, 7, 1.5, 1, 1.5])) },
    // A TKL without the F row.
    70: { keys: rows([[0, ...top, -.35, ones(3)], [1, ...q, -.35, ones(3)], [2, ...a], [3, 2.25, ones(10), 2.75, -1.35, 1], [4, 1.5, 1, 1.5, 7, 1.5, 1, 1.5, -.35, ones(3)]]) },
    75: { keys: rows([[0, 1, -.5, ones(4), -.5, ones(4), -.5, ones(4), -.5, 1], [1.25, ...top, 1], [2.25, ...q, 1], [3.25, ...a, 1],
      [4.25, 2.25, ones(10), 1.75, 1], [5.25, 1.5, 1, 1.5, 7, 1.5, -.5, ones(3)]]) },
    akko75: { keys: [...rows([[0, 1, -.25, ones(4), -.25, ones(4), -.25, ones(4), -.25, 1], [1.25, ...top, -.25, 1], [2.25, ...q, -.25, 1], [3.25, ...a, -.25, 1],
      [4.25, 2.25, ones(10), 1.75, -.25, 1, 1], [5.25, ...mods, ones(3), -.25, ones(3)]]), { x: 15.25, y: 0, w: 1, knob: true }] },
    65: { keys: rows([[0, ...top, 1], [1, ...q, 1], [2, ...a, 1], [3, 2.25, ones(10), 1.75, 1, 1], [4, ...mods, 1.25, 1.25, -.5, ones(3)]]) },
    // ISO Enter and a split Backspace, zoned by switch like the Neo65.
    '65iso': { keys: [...rows([[0, ones(16)], [1, 1.5, { z: 'alpha' }, ones(12), rest, -1.5, 1], [2, 1.75, { z: 'alpha' }, ones(11), rest, 1, -1.25, 1],
      [3, 2.25, { z: 'alpha' }, ones(10), 1.75, { z: 'arrow' }, 1, rest, 1], [4, ...mods, 1.25, 1.25, -.5, { z: 'arrow' }, ones(3)]]), { x: 13.75, y: 1, w: 1.25, h: 2, z: '' }] },
    poly: { keys: rows([[0, 1, -.25, ...top, -.25, 1], [1, 1, -.25, ...q, -.25, 1], [2, 1, -.25, ...a, -.25, 1], [3, -1.25, 2.25, ones(10), 1.75, 1],
      [4, -1.25, ...mods, 1.25, 1.25, -.5, ones(3)]]) },
    60: { keys: rows([[0, ...top], [1, ...q], [2, ...a], [3, 2.25, ones(10), 2.75], [4, ...mods, ones(4).map(() => 1.25)]]) },
    hhkb: { keys: rows([[0, ones(15)], [1, ...q], [2, ...a], [3, 2.25, ones(10), 1.75, 1], [4, -1.5, 1, 1.5, 7, 1.5, 1]]), box: [0, 0, 15, 5] },
    katana: { keys: rows([[0, ones(15)], [1, 1.5, ones(12), 1.5], [2, 1.25, ones(5), 1.25, 1.25, ones(5), 1.25], [3, ones(15)],
      [4, 1, 1.25, 1.25, 1.25, long, 2.25, rest, 1, long, 2, rest, ones(5)]]) },
    // Measured from a photo of the real board.
    alice: { hull: true, keys: [
      ...rows([[0, -.55, ones(3)], [1, -.35, 1.5, 1], [2, -.18, 1.75, 1], [3, 2.25, 1], [4, 1.5]]),
      ...turn([0, -.5, -.25, .25, .25].flatMap((x, y) => rows([[y, y < 4 ? ones(4) : [1.5, 2, 1]]], x)), 3.71, .09, 12),
      ...turn([-4, -4.5, -4.25, -3.75, -4.3].flatMap((x, y) => rows([[y, y < 4 ? ones(4) : [2.75, 1.5]]], x)), 11.62, .09, -12),
      ...rows([[0, -11.87, 1, 1, 2], [1, -11.6, ones(3), 1.5], [2, -12.1, 1, 1, 2.25], [3, -12.5, 1, 1.75, -.2, 1], [4.1, -14.45, ones(3)]]),
      ...rows([[-.27, -16, 1], [.73, -16.25, 1], [1.73, -16.45, 1]])] },
    // Both measured from the makers' renders.
    neoergo: { hull: true, keys: [
      ...rows([[0, -2, ones(3)], [1, -1.9, 1.5, 1], [2, -1.8, 1.75, 1], [3, -1.67, 2.25, 1], [4, -1.4, 1.5, 1]], -2),
      ...turn([0, -.4, -.05, .46, .66].flatMap((x, y) => rows([[y, y < 4 ? ones(4) : [1.5, 2.25]]], x)), 3.08, .05, 10),
      ...turn([0, -.53, -.42, -.95, -.95].flatMap((x, y) => rows([[y, y < 4 ? ones(4) : [2.75, 1]]], x)), 7.76, .71, -10),
      ...rows([[0, -1, ones(4)], [1, -.6, ones(3), 1.5], [2, -.75, 1, 1, 2.25], [3, -.55, ones(3), 1.75], [4, -1.58, ones(3)]], 11),
      ...rows([[0, -.52, 1], [1, -.4, 1], [2, -.3, 1], [3, -.15, 1]], -2)] },
    dolice: { hull: true, keys: [
      ...rows([[0, -2, ones(3)], [1, -1.72, 1.5, 1], [2, -1.53, 1.75, 1], [3, -1.33, 2.25, 1], [4, -1.31, 1.5]], -2),
      ...turn([0, -.47, -.23, .37, 0].flatMap((x, y) => rows([[y, y < 4 ? ones(4) : [1.5, 2, 1]]], x)), 3.1, .05, 12),
      ...turn([0, -.53, -.29, -.82, -.81].flatMap((x, y) => rows([[y, y < 4 ? ones(4) : [2.75, 1.5]]], x)), 7.36, .69, -12),
      ...rows([[0, -.43, ones(4)], [1, -.1, ones(3), 1.5], [2, -.6, 1, 1, 2.25], [3, -.3, 1, 1, 1.75, 1], [4, -3.3, 1.5]], 11),
      ...rows([[-.1, -.72, 1], [.9, -.5, 1], [1.9, -.3, 1]], -2)] },
    np21: { keys: rows([0, 1, 2, 3, 4, 5].map(y => [y, ones(4)])) },
    agarmini: { keys: rows([[0, ones(13)], [1, 1.25, ones(10), 1.75], [2, 1.75, ones(9), 1.25, 1], [3, -1.25, 1, 1.25, 3, 3, 1.25, 1]]), box: [0, 0, 13, 4] },
    corne: { wrap: true, keys: [...corneHalf(), ...flip(corneHalf(), 16)] }
  };
})();

/* The computer key behind each drawn key, in drawing order. An empty string does nothing. */
const CODES = (() => {
  const w = s => s.split(' ').map(x => x === '-' ? '' : /^[A-Z]$/.test(x) ? 'Key' + x : /^\d$/.test(x) ? 'Digit' + x : x);
  const n = '1 2 3 4 5 6 7 8 9 0 Minus Equal', num = `Escape ${n} Backspace`, q = 'Tab Q W E R T Y U I O P BracketLeft BracketRight', a = 'CapsLock A S D F G H J K L Semicolon Quote Enter', z = 'ShiftLeft Z X C V B N M Comma Period Slash ShiftRight', m = 'ControlLeft MetaLeft AltLeft Space', F = 'Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12', arr = 'ArrowLeft ArrowDown ArrowRight';
  return {
    tkl: w(`${F} F13 PrintScreen ScrollLock Pause Backquote ${n} Backspace Insert Home PageUp ${q} Backslash Delete End PageDown ${a} ${z} ArrowUp ${m} AltRight MetaRight ContextMenu ControlRight ${arr}`),
    tkl7: w(`${F} F13 PrintScreen ScrollLock Pause Backquote ${n} Backspace Insert Home PageUp ${q} Backslash Delete End PageDown ${a} ${z} ArrowUp ${m} AltRight MetaRight ControlRight ${arr}`),
    70: w(`${num} Insert Home PageUp ${q} Backslash Delete End PageDown ${a} ${z} ArrowUp ${m} AltRight MetaRight ControlRight ${arr}`),
    75: w(`${F} PrintScreen Backquote ${n} Backspace Home ${q} Backslash Delete ${a} PageUp ${z} ArrowUp ${m} AltRight ${arr}`),
    akko75: w(`${F} Delete Backquote ${n} Backspace Home ${q} Backslash PageUp ${a} PageDown ${z} ArrowUp End ${m} AltRight - ControlRight ${arr} -`),
    65: w(`${num} Delete ${q} Backslash Home ${a} PageUp ${z} ArrowUp PageDown ${m} AltRight - ${arr}`),
    '65iso': w(`Escape ${n} Backquote Backspace Delete ${q} PageUp ${a.replace(' Enter', '')} Backslash PageDown ${z} ArrowUp End ${m} MetaRight ControlRight ${arr} Enter`),
    poly: w(`- ${num} Delete - ${q} Backslash Home - ${a} PageUp ${z} ArrowUp ${m} AltRight - ${arr}`),
    60: w(`${num} ${q} Backslash ${a} ${z} ${m} AltRight MetaRight ContextMenu ControlRight`),
    hhkb: w(`Escape ${n} Backslash Backquote ${q} Backspace ControlLeft ${a.slice(9)} ${z} - AltLeft MetaLeft Space MetaRight AltRight`),
    katana: w(`Escape 1 2 3 4 5 6 Home 7 8 9 0 Minus Equal ScrollLock Tab Q W E R T BracketLeft BracketRight Y U I O P Backslash ControlLeft A S D F G MetaLeft ControlRight H J K L Semicolon - ShiftLeft Z X C V B - Space - N M Comma Period ArrowUp Slash Delete AltRight MetaRight AltLeft Enter PrintScreen Backspace - - ArrowLeft ArrowDown ArrowRight`),
    alice: w(`Escape 1 2 Tab Q CapsLock A ShiftLeft Z ControlLeft 3 4 5 6 W E R T S D F G X C V B AltLeft Space MetaLeft 7 8 9 0 Y U I O H J K L N M Comma Period Space AltRight Minus Equal Backspace P BracketLeft BracketRight Backslash Semicolon Quote Enter Slash ShiftRight ArrowUp ArrowLeft ArrowDown ArrowRight Delete PageUp PageDown`),
    neoergo: w(`Escape 1 2 Tab Q CapsLock A ShiftLeft Z ControlLeft MetaLeft 3 4 5 6 W E R T S D F G X C V B AltLeft Space 7 8 9 0 Y U I O H J K L B N M Comma Space AltRight Minus Equal Backquote Backspace P BracketLeft BracketRight Backslash Semicolon Quote Enter Period Slash ArrowUp ShiftRight ArrowLeft ArrowDown ArrowRight Delete PageUp PageDown -`),
    dolice: w(`Escape 1 2 Tab Q CapsLock A ShiftLeft Z ControlLeft 3 4 5 6 W E R T S D F G X C V B AltLeft Space MetaLeft 7 8 9 0 Y U I O H J K L B N M Comma Space AltRight Minus Equal Backslash Backquote P BracketLeft BracketRight Backspace Semicolon Quote Enter Period Slash ShiftRight MetaRight ControlRight Delete PageUp PageDown`),
    agarmini: w(`Escape Q W E R T Y U I O P Backslash Backspace Tab A S D F G H J K L Semicolon Enter ShiftLeft Z X C V B N M Comma Period ShiftRight ContextMenu ControlLeft AltLeft Space Space AltRight ControlRight`),
    corne: w(`Tab CapsLock ShiftLeft Q A Z W S X E D C R F V T G B MetaLeft - Space Backspace Quote Escape P Semicolon Slash O L Period I K Comma U J M Y H N AltRight - Enter`)
  };
})();
const LETTER = { Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/' };
const letterOf = c => c.startsWith('Key') ? c[3] : c.startsWith('Digit') ? c[5] : LETTER[c] || '';
const dark = hex => { const v = parseInt(hex.slice(1), 16); return ((v >> 16) * 3 + (v >> 8 & 255) * 6 + (v & 255)) / 10 < 135; };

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

/* The board sits on a mat of W x H squares, lined up with the grid. With letters, W and H are worked out from the board and keys carry their code so they can be typed on. */
function drawBoard(b, W, H, zones, caps, letters) {
  const L = LAYOUTS[b.layout], pts = L.box ? [[L.box[0], L.box[1]], [L.box[2], L.box[3]]] : L.keys.flatMap(corners);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const pad = L.hull ? 2 : 1.2; // letters: the board fills the drawing, off the grid
  if (letters) { W = w + pad; H = h + pad + .2; }
  const dx = letters ? pad / 2 - x0 : (L.hull ? (W - w) / 2 : Math.max(1, Math.round((W - w) / 2))) - x0, dy = letters ? pad / 2 - y0 : Math.round((H - h) / 2 * 2) / 2 - y0;
  const [col, op] = b.case, f = n => +n.toFixed(3), P = .42;
  const at = k => k.r ? ` transform="translate(${f(k.ox)} ${f(k.oy)}) rotate(${k.r})"` : '';
  const shape = () => L.wrap ? L.keys.map(k => `<rect x="${f(k.x)}" y="${f(k.y)}" width="${k.w}" height="${k.h || 1}"${at(k)}/>`).join('')
    : L.hull ? `<path d="M${hullOf(pts).map(p => p.map(f).join(' ')).join('L')}Z"/>` : `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}"/>`;
  const body = (fill, extra = '') => `<g fill="${fill}" stroke="${fill}" stroke-width="${P * 2}" stroke-linejoin="round" ${extra}>${shape()}</g>`;
  const grain = b.wood ? `<g stroke="#5b3318" stroke-width=".05" fill="none" opacity=".7">${[-.28, -.12].map(y => `<path d="M-.3 ${y}q4 .12 8 0t7.6 0M-.3 ${5.2 + y * -.3}q5 -.1 9 0t6.6 0"/>`).join('')}</g>` : '';
  const codes = CODES[b.layout] || [], paint = {};
  // paint: a colour, then the keys that have it. @5 is the sixth key, for keys that do nothing.
  for (const [c, ks] of Object.entries(!zones && b.paint || {})) for (const k of ks.split(' ')) paint[/^[A-Z]$/.test(k) ? 'Key' + k : /^\d$/.test(k) ? 'Digit' + k : k] = c;
  const keys = L.keys.map((k, i) => {
    const kh = k.h || 1, mod = k.w !== 1 && k.w < 6, z = zones && b.switches.some(s => s.zone === k.z) && k.z;
    const accent = !zones && (k === L.keys[0] || (k.w === 2.25 && k.x > 10));
    const c = paint[codes[i]] || paint['@' + i] || (!z && caps ? (accent ? caps[2] : mod && !zones ? caps[1] : caps[0]) : '');
    const code = letters && codes[i] || '', ch = letters === 'print' && code ? letterOf(code) : '';
    return `<g${at(k)}${code ? ` data-k="${code}"` : ''}${z ? ` class="${z}"` : c ? ` style="--c:${c}" class="own"` : mod ? ' class="mod"' : ''}><rect class="s" x="${f(k.x + .035)}" y="${f(k.y + .035)}" width="${f(k.w - .07)}" height="${f(kh - .07)}" rx="${k.knob ? .46 : .13}"/><rect class="t" x="${f(k.x + .15)}" y="${f(k.y + .08)}" width="${f(k.w - .3)}" height="${f(kh - .32)}" rx="${k.knob ? .35 : .11}"/>${ch ? `<text x="${f(k.x + .26)}" y="${f(k.y + .43)}" fill="${b.ink || (c && dark(c) ? '#fff' : '#1b2a25')}">${ch === '<' ? '&lt;' : ch}</text>` : ''}</g>`;
  }).join('');
  return `<svg class="board" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g transform="translate(${f(dx)} ${f(dy)})">
    <g transform="translate(.1 .2)" opacity="${op < 1 ? .16 : .3}">${body('#04201a')}</g>
    ${body(col, `opacity="${op}"`)}${grain}${keys}</g></svg>`;
}
