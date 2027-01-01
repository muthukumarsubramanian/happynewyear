# Happy New Year 2027

An animated New Year card: a 3-second countdown, then fireworks and a message from Muthu & Family.

**Open it:** https://muthukumarsubramanian.github.io/happynewyear/?v=2

- Edit the message in `index.html`.
- Run locally with `npm start`, then open http://localhost:8027.
- Run the tests with `npm test` (no dependencies to install).
- The link thumbnail is `assets/preview-family.jpg`, a 1200x630 screenshot of `tools/preview.html`. `assets/icon.png` is the same page at 180x180 with `#icon`.

Chat apps cache previews by link. After changing the thumbnail, raise `?v=2` in `index.html` and `tests/page.test.js` so the new one shows.

GitHub Pages serves the `main` branch from the root folder.
