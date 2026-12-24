# Keyboard builds

Live at https://keebs.xtrem21.biz.id (GitHub Pages, from `main`).

- `data.js` holds everything: builds, switches, loose switches, keycaps. The notes at the top explain each field.
- `boards.js` draws the keyboards. `app.js` runs the pages. `style.css` sets the look.
- `prices.json` holds your prices. The site writes it when GitHub is connected in the Prices tab. `prices.js` runs that tab.
- No build step. Push to `main` and the site updates in a minute or two.

## Use your own photos

Add a `photos` folder, put a picture in it, then change that board's line in `data.js`:

    photo: {src: 'photos/agar.jpg', by: 'Nicholas'},

Until then, photos load from the shop or maker named under each one. If one stops loading, the site shows the drawing instead.
