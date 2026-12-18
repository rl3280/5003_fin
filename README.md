# *LAMBOOZLED!* Digital Edition — Variant B (Classroom A/B Prototype)

The live version is at <a href="https://ubercrawl.net/5003-fin/" target="_blank">ubercrawl.net/5003-fin</a>.

A zero-dependency, single-screen (`100dvh`) digital web adaptation of *LAMBOOZLED!* built for offline portability, seamless GitHub Pages syncing, and live classroom media-literacy discourse (**1 Human Investigator vs. 2–3 stateless AI Sheep Bots**).

#### *Preface: Notebook ➡︎ Gemini ➡︎ VSCode/CoPilot/GitHub*
We started by gathering <a href="./docs/lamboozled_research.md">on point academic research articles</a> and stored them in Notebook.

Then, we made three passes on the physical card deck, decomposing its attributes into an <a href="./docs/card_annotations.csv">annotation spreadsheet</a>.  So by <a href="./ver1">Version 1</a>, we generated and verified 101 cards using only HTML and CSS.

Then we went over to Gemini to make the spec sheets.  These were documented in <a href="./AGENTS.md">AGENTS.md</a>.

Finally, this work was migrated over to VSCode/CoPilot/GitHub for the actual coding.  A <a href="./docs/lamboozled_variant_b_bootup_checklist_12_15.md">"bootup_checklist"</a> was generated to control the code generation.

What follows is what the AI generated.

## 1. Architectural Overview (Wireframe Walkthrough)

The accompanying architecture wireframe ([`5003_fin_wireframe.jpg`](./5003_fin_wireframe.jpg)) maps how four minimal layers fit together inside a single portable HTML file without external `.json` data files or backend servers:

### A. Module Dependency Tree (Left Top)

JavaScript is split into four small, single-responsibility ECMAScript modules mounted from a single bootstrap script in [`index.html`](./index.html):

```text
render.js          ← UI rendering, click-to-stage cards, & peer debate controls
  ├── state.js     ← DOM hydration, GameState, & 6-state pedagogical FSM
  ├── actions.js   ← Literal direction mutations for all 12 ACT-* cards
  └── bot.js       ← Stateless AI Sheep Bot board evaluator & counter heuristics
```

* **Bootstrap Entry (`index.html`):**

  ```html
  <script>
    import('./render.js').then(({ mountGame }) => {
      mountGame(document.querySelector('.game-board'));
    });
  </script>
  ```

### B. Persistent Two-Zone `100dvh` Layout ("Solves the Popup Problem")

Instead of hiding the shared table behind modal popups or shrinking cards into unreadable thumbnails, `.game-board` uses CSS Grid locked to the exact viewport height:

```css
.game-board {
  height: 100dvh;
  display: grid;
}
```

| Zone | HTML Semantic Container | Contents & Pedagogical Role |
| :--- | :--- | :--- |
| **Table Zone** (Top) | `<section class="table-zone">` | `<header class="opponent-strip">` with `#sheepbots` status pills + `<div class="table-cards">` holding the **1 active News Card** (`.news-group`) and **4 active Context Cards** (`.context-group`, slots `1–4`). Keeps shared evidence permanently visible for close cross-referencing. |
| **Player Zone** (Bottom) | `<section class="player-zone">` | `<div class="action-strip">` (`Controls`, `Details`, `[ Draw ]`, `[ Play Action ]`, `[ DROP EVIDENCE! ]`) + `<section class="hand-group">` (`.hand-slots`) where Evidence cards toggle `.is-selected` for click-to-stage commitment. |

#### Card Component Classes & Styling Note

* `.card-news` — Active 1-point News headline cards
* `.card-context` — Shared Context suit cards *(Note from wireframe: check for the flagged **purple error** styling mismatch on `.card-context` during your next CSS pass.)*
* `.card-evidence` — Stance-tagged Evidence cards (`REAL` / `FAKE`)
* `.card-action` — Non-terminal `ACT-*` cards

### C. Zero-`.json` "DOM-as-Database" Registry (Right Bottom)

All card definitions live directly inside [`index.html`](./index.html) inside a hidden semantic registry:

```html
<section id="card-registry" hidden>
  <!-- 91 unique <article class="card"> templates expanding to 101 runtime cards via data-count -->
</section>
```

On startup, `state.js` runs:

```js
export function hydrateDeckFromDOM(registry) { ... }
```

This eliminates `fetch()` calls and CORS issues so the app runs identically over `file://`, VS Code Live Server, and GitHub Pages.

### D. Pedagogical Finite State Machine (`PHASE`)

The state machine mirrors the **Hobbs & Literat Media Literacy Cycle** using a frozen enum in `state.js`:

```js
export const PHASE = Object.freeze({
  BOOT: 'BOOT',
  INVESTIGATE: 'INVESTIGATE_ECOSYSTEM',
  GATHER: 'GATHER_AND_STRATEGIZE',
  REACTION: 'ACTION_REACTION',
  DROP: 'THE_DROP_ARGUMENT',
  DEBATE: 'PEER_CHALLENGE_AND_VOTE',
  SCORING: 'CONSENSUS_SCORING',
  GAME_OVER: 'GAME_OVER'
});
```

1. **`BOOT`** $\rightarrow$ **`INVESTIGATE_ECOSYSTEM`**
   Hydrates decks from `#card-registry` and performs a **Rule #6 full-deck reshuffle**: deals `1` News Card, `4` Context Cards, and `5` cards per player.
2. **`GATHER_AND_STRATEGIZE`**
   Active player chooses:
   * **Optional — Play `ACTION`:** Enters `ACTION_REACTION` (1-step *Mirror!* / *Shutdown!* check), resolves the card's literal `direction`, and returns to `GATHER_AND_STRATEGIZE` (**Rule #3**: Action cards do not end the turn).
   * **Option B — Draw 1 Card:** Draws from the deck and advances turn order.
   * **Option C — Click `"THE DROP!"`:** Locks in staged same-stance cards and advances to showdown.
3. **`THE_DROP_ARGUMENT`**
   All players reveal their best valid same-stance Evidence sets side-by-side beneath the table cards.
4. **`PEER_CHALLENGE_AND_VOTE`**
   Human classroom debate phase to scrutinize shaky `1-point` News claims and toggle challenged cards as *Upheld* or *Overruled* before tallying.
5. **`CONSENSUS_SCORING`** $\rightarrow$ **`GAME_OVER`**
   Awards `+1` round point to the winner (or resolves ties per Rule #5). Loops back to `INVESTIGATE_ECOSYSTEM` until a player reaches `targetScore` (`5` points).

## 2. Project Documentation

* [`AGENTS.md`](./AGENTS.md) — Repository guardrails & Copilot instructions
* [`pedagogy-frame`](./docs/lamboozled_pedagogy_frame.md) — Media literacy design principles
* [`card-taxonomy`](./docs/lamboozled_card_taxonomy_spec.md) — Master 101-card registry & ID semantics
* [`action-cards`](./docs/lamboozled_action_cards_spec.md) — Deterministic state mutations for all 12 `ACT-*` cards
* [`state-machine`](./docs/lamboozled_state_machine_spec.md) — Full FSM transitions & stateless AI Sheep Bot heuristic
* [`bootup-checklist`](./docs/lamboozled_variant_b_bootup_checklist_12_15.md) — ThinkPad T14 + VS Code / Copilot build sequence

## 3. Architecture Wireframe

<p align="center">
<a href="./5003_fin_wireframe.jpg">
  <img src="./5003_fin_wireframe_sm.png" alt="LAMBOOZLED! Variant B Architecture Wireframe" width="600" />
  </a>
</p>
