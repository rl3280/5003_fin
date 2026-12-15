# bootup-checklist.md — ThinkPad T14 + VS Code / Copilot Build Protocol

**Document Purpose:** Step-by-step morning bootup and Copilot prompt sequence for building and verifying the *LAMBOOZLED!* Variant B Classroom A/B Prototype on Windows ARM64 (Lenovo ThinkPad T14 Snapdragon) with zero `.json` dependencies and GitHub Pages portability.

---

## 1. Pre-Flight & Repo Verification (5 Minutes)

1. **Sync & Branch:**
   Pull your updated repository, create a clean A/B testing branch (`git checkout -b variant-b-classroom`), and verify your folder structure matches:

   ```text
   /
   ├── index.html
   ├── style.css
   ├── svg/
   └── docs/
       ├── pedagogy-constraints.md
       ├── card-taxonomy.md
       ├── action-cards-spec.md
       ├── state-machine.md
       ├── rules.txt
       └── bootup-checklist.md
   ```

2. **Zero-Server Local Preview:**
   Open `index.html` using VS Code **Live Server** or another local web server. The game uses **DOM-as-Database** (`index.html` holds all cards with `data-*` attributes) and never fetches card data. The local server works offline; standard Edge and Chrome block JavaScript module imports when the page is opened directly via `file://`.

3. **Create `.github/copilot-instructions.md`:**
   Save the following project guardrails into `.github/copilot-instructions.md` so GitHub Copilot enforces them automatically on every prompt:

   ```markdown
   # Copilot Instructions — LAMBOOZLED! Variant B
   - **Zero `.json` Files:** Hydrate all cards directly from `<article class="card">` elements in `index.html` (`DOM-as-Database`). Never use `fetch()` for card data.
   - **Single-Screen `100dvh` Layout:** Lock viewport to `height: 100dvh; overflow: hidden;` with zero modal popups so the News Card, 4 Context Cards, and Player Hand remain visible simultaneously.
   - **Minimal Vanilla ES Modules:** Keep JS modular and lightweight under `/js` (`js/engine/state.js`, `js/engine/actions.js`, `js/engine/bot.js`, `js/ui/render.js`).
   - **Relative Asset Paths:** Always use relative paths (`./svg/...`, `./jpg/...`) for GitHub Pages subpath compatibility.
   ```

---

## 2. Sequenced Copilot Build Order (4 Atomic Prompts)

Open **Copilot Chat (Agent or Edit mode)** and generate **one layer at a time** using `#file` references:

### Step 1 — Data Hygiene & Semantic DOM (`index.html`)
> **Prompt:**
> *"Read `#file:docs/card-taxonomy.md`. Audit `#file:index.html` so all 91 unique card templates (expanding to 101 runtime cards via `data-count`) are present as semantic `<article class="card">` elements inside a hidden `<template id="card-registry">` (or `<section hidden>`). Normalize `up/down` suits to `up_down`, rename the TRUE Twitter card to `EVI-UP-twt`, remove duplicate `EVI-SR-trs`, add the 5 missing CSV Evidence cards (`EVI-HD-nbdy`, `EVI-MR-octxn`, `EVI-MR-real`, `EVI-MR-octx`, `EVI-MS-wlwtn`), and populate `data-card-id`, `data-class`, `data-suit`, `data-stance`, `data-points`, `data-count`, and `data-feature` attributes per the taxonomy."*

* **Verification Check:** Open DevTools Console and run:
  ```js
  document.querySelectorAll('#card-registry .card').length
  ```
  Confirm it returns **`91`** unique card templates (`15` News + `8` Context + `56` Evidence + `12` Action).

### Step 2 — Persistent `100dvh` Two-Zone Layout (`style.css`)
> **Prompt:**
> *"Read `#file:docs/pedagogy-constraints.md` and `#file:docs/state-machine.md`. Refactor `#file:style.css` into a single-screen `100dvh` persistent two-zone CSS Grid (Top Zone ~48%: Opponent Strip + Active News Card + 4 Context Cards; Bottom Zone ~52%: Action Strip + Player Hand). Add `.is-selected` (`transform: translateY(-16px)` + REAL/FAKE stance border glow) and non-blocking `:hover`/`.is-zoomed` (`transform: scale(1.55)`) card inspection."*

* **Verification Check:** Resize browser DevTools to a `1366x768` Chromebook viewport and confirm **zero scrollbars** and legible headlines, URLs, and evidence statements.

### Step 3 — DOM Loader & Deterministic Engine (`js/engine/state.js` + `js/engine/actions.js`)
> **Prompt:**
> *"Read `#file:docs/state-machine.md` and `#file:docs/action-cards-spec.md`. Generate `js/engine/state.js` (to hydrate cards from `#card-registry`, expand Action `data-count` into the 78-card draw deck, and run the 6-state pedagogical FSM with Rule #3 non-terminal Action flow and Rule #6 full-deck round reshuffles) and `js/engine/actions.js` implementing all 12 literal `direction` Action mutations plus 1-step `ACT-Mr`/`ACT-Sd` reactions."*

* **Verification Check:** Verify dealing a round produces 1 News Card, 4 Context Cards, 5 cards per player, and enforces same-stance selection when staging Evidence cards.

### Step 4 — Stateless AI Sheep Bots & Classroom Showdown (`js/engine/bot.js` + `js/ui/render.js`)
> **Prompt:**
> *"Read `#file:docs/state-machine.md` and `#file:docs/action-cards-spec.md`. Generate `js/engine/bot.js` (stateless board evaluator + `ACT-Mr`/`ACT-Sd` reaction heuristics) and `js/ui/render.js` wiring click-to-stage cards, targeted Bot pill selection, and the `PEER_CHALLENGE_AND_VOTE` showdown controls for live classroom debate."*

* **Verification Check:** Play one full 5-point game end-to-end against 2 AI Sheep Bots, verifying *Hacked!*, *Mirror!*, *The Drop*, and a peer challenge vote.
* **Controls:** Select Evidence cards of one stance, or select an Action and its target before playing it. Use the hand page buttons when needed. After a Drop, discuss the displayed claims, select **Challenge Claim**, and mark cards upheld or overruled before confirming the score.

---

## 3. Pre-Test Smoke Check for Professor Kuwata's Class

* **Relative Paths Audit:** Search `index.html`, `style.css`, and `js/` for leading slashes (`"/svg/` or `"/jpg/`) and replace with `./svg/` and `./jpg/` so GitHub Pages subpath hosting loads every asset cleanly.
* **Push & Live Test:** Push your working branch (`git push -u origin variant-b-classroom`) and verify the live GitHub Pages URL in a fresh browser window prior to class.

>So one last question, I don't need to worry about the card_annotation.csv any more?

**Correct—your running web app will never touch `card_annotation.csv` at runtime.** Because you adopted the **DOM-as-Database** architecture, `index.html` is your single source of truth once those 101 cards are normalized inside it.

Keep `card_annotation.csv` tucked away in `/docs` purely as a **read-only reference artifact** for two quick things tomorrow:

1. **Step 1 Verification:** When Copilot audits `index.html` (adding the 5 missing Evidence cards and verifying the `data-features` / `data-stance` attributes), you can pass `#file:docs/card_annotation.csv` alongside `#file:docs/card-taxonomy.md` so Copilot pulls the exact verbatim text for those 5 cards without typos.
2. **Research Provenance:** Keeping it in `/docs` shows Professor Kuwata the clean audit trail from your team's raw spreadsheet annotations to the final semantic HTML deck.

Once Step 1 (`index.html` card audit) passes tomorrow morning, you never have to open or maintain `card_annotation.csv` again. Get some rest—you're completely set for tomorrow!