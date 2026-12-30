# Keyboard builds

Live at https://keebs.xtrem21.biz.id (GitHub Pages, from `main`).

- `data.js` holds everything: builds, switches, loose switches, keycaps, stabs. The notes at the top explain each field.
- `boards.js` draws the keyboards. `app.js` runs the pages. `style.css` sets the look.
- `prices.json` holds your prices, changed spare counts and the parts you add. The site writes it when GitHub is connected in the Prices tab.
- `prices.js` runs prices and saving. `parts.js` runs the Parts tab.
- The files in `index.html` end in `?v=`. Change that when you edit a file, or browsers keep the old one for 10 minutes.
- `more.js` runs the wish list and the timeline.
- The site is view only. To edit it, open Prices, then Owner sign in, and connect a GitHub token that can write to this repo.
- `b/` has one small page per board, so a shared link shows that board's photo. After adding a board, run `node tools/share-pages.js`.
- No build step. Push to `main` and the site updates in a minute or two.

## Use your own photos

Add a `photos` folder, put a picture in it, then change that board's line in `data.js`:

    photo: {src: 'photos/agar.jpg', by: 'Nicholas'},

Twelve boards already have their own photo there. For the rest, photos load from the shop or maker named under each one. If one stops loading, the site shows the drawing instead.

## Shop prices

`shops.js` holds what shops asked for each board and part, with the setup each price buys. `tools/shop-scan.js` reads the prices again: open a shop's site, paste the file into the browser console, then run `await SCAN('US')` with the shop's country code.

`RUNS` in the same file holds the interest check and group buy dates and prices. They come from Geekhack threads, ai03.com and [matrixzj's keycap database](https://github.com/matrixzj/matrixzj.github.io). Only facts are used, with a link to each source.
