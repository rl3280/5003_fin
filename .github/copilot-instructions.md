# Copilot Instructions - LAMBOOZLED! Variant B
- **Zero `.json` Files:** Hydrate all cards directly from `<article class="card">` elements in `index.html` (`DOM-as-Database`). Never use `fetch()` for card data.
- **Single-Screen `100dvh` Layout:** Lock viewport to `height: 100dvh; overflow: hidden;` with zero modal popups so the News Card, 4 Context Cards, and Player Hand remain visible simultaneously.
- **Minimal Vanilla ES Modules:** Keep JS modular and lightweight under `/js` (`js/engine/state.js`, `js/engine/actions.js`, `js/engine/bot.js`, `js/ui/render.js`).
- **Relative Asset Paths:** Always use relative paths (`./svg/...`, `./jpg/...`) for GitHub Pages subpath compatibility.