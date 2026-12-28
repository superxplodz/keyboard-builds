// Makes b/<board>.html, a small page per board so a shared link shows that board's photo in a chat.
// Run it after adding a board or changing a first photo:  node tools/share-pages.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), site = 'https://keebs.xtrem21.biz.id/';
const BUILDS = new Function(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + '; return BUILDS;')();
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), dir = path.join(root, 'b');
fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
for (const b of BUILDS) {
  const img = b.photo ? /^https/.test(b.photo.src) ? b.photo.src : site + b.photo.src : site + 'photos/share.jpg', say = b.about.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.');
  fs.writeFileSync(path.join(dir, b.id + '.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(b.board)}</title>
<meta name="robots" content="noindex, nofollow"><meta name="description" content="${esc(say)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Keyboard builds"><meta property="og:title" content="${esc(b.board)}"><meta property="og:description" content="${esc(say)}">
<meta property="og:url" content="${site}b/${b.id}.html"><meta property="og:image" content="${esc(img)}"><meta name="twitter:card" content="summary_large_image">
<script>location.replace('../#${b.id}')</script><meta http-equiv="refresh" content="1;url=../#${b.id}"></head>
<body><p><a href="../#${b.id}">Open ${esc(b.board)}</a></p></body></html>
`);
}
console.log(BUILDS.length + ' pages');
