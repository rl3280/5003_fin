# AGENTS.md — LAMBOOZLED! Web App Technical Design Document

## 1. Project Overview & Architectural Mandate
This document defines the technical architecture, DOM conventions, CSS performance rules, and JavaScript state patterns for the digital implementation of *LAMBOOZLED!* (Literat et al., 2021). 

All code generated for this repository **must** strictly preserve the physical game's core design parameters—specifically **Systems Thinking** (evaluating news within environmental context), **Skills as Strategies** (matching 1–3 point evidence to specific table features), and **Cycles of Expertise** (rapid multi-round execution across 2–12 players)—using lightweight, zero-dependency HTML5, CSS3, and Vanilla JavaScript.

### Core Engineering Rules for Agents
1. **Single Source of Truth:** Never store game state inside DOM elements or scrape HTML text to calculate points. Maintain all game state in a centralized `GameState` JavaScript object; treat the DOM strictly as a reactive view layer.
2. **Attribute-Driven State & Styling:** Use a single base `.card` class paired with HTML5 `data-*` attributes (`data-type`, `data-stance`, `data-selected`) rather than proliferating modifier classes.
3. **Zero-Bloat Performance:** Target low-resource classroom Chromebooks and tablets. Use `<template>` cloning for card instantiation, CSS Grid/Flexbox for layout, and GPU-composited properties (`transform`, `opacity`) for animations.
4. **Event Delegation:** Never bind individual `click` or `keydown` listeners to individual card nodes. Bind single listeners to parent containers (`#player-hand`, `#action-controls`, `#shared-table`).

---

## 2. Semantic HTML5 Structure (`index.html`)

Map the DOM directly to the game's spatial zones: the HUD, the Shared Table (1 central News Card + 4 Context Cards), the Showdown/Debate Overlay, and the Player Dock (5-card private hand).

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>LAMBOOZLED! — News Literacy Card Game</title>
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/cards.css">
</head>
<body>
  <!-- HUD: Turn state, active round, and player scoreboard -->
  <header id="game-hud" role="banner">
    <div id="round-tracker">Round <span id="round-num">1</span></div>
    <div id="active-player-banner" aria-live="polite">Player 1's Turn</div>
    <div id="scoreboard" aria-live="polite"></div>
  </header>

  <!-- MAIN TABLE: Shared environmental context ("Systems Thinking" zone) -->
  <main id="game-board">
    <section id="shared-table" aria-label="Active News and Context">
      
      <!-- Central News Card Slot -->
      <div id="news-slot" class="card-zone" aria-label="Central News Story">
        <!-- Injected dynamically via #card-template -->
      </div>

      <!-- 4 Context Card Slots -->
      <div id="context-grid" class="card-zone" aria-label="External Context Cards">
        <div class="context-slot" data-slot="0"></div>
        <div class="context-slot" data-slot="1"></div>
        <div class="context-slot" data-slot="2"></div>
        <div class="context-slot" data-slot="3"></div>
      </div>
    </section>

    <!-- DEBATE / SHOWDOWN OVERLAY: Hidden until a player "drops" evidence -->
    <section id="showdown-arena" hidden aria-label="Evidence Comparison and Debate">
      <div id="submitted-hands"></div>
      <div id="challenge-controls"></div>
    </section>
  </main>

  <!-- PLAYER HAND & ACTIONS: Private player workspace -->
  <footer id="player-dock">
    <div id="action-controls" role="toolbar" aria-label="Turn Actions">
      <button type="button" id="btn-draw" data-action="draw">Draw Card</button>
      <button type="button" id="btn-play-action" data-action="action" disabled>Play Action</button>
      <button type="button" id="btn-drop-evidence" data-action="drop" disabled>Drop Evidence (0 pts)</button>
    </div>

    <!-- 5-Card Hand Container -->
    <section id="player-hand" aria-label="Your Hand" role="list">
      <!-- Evidence & Action cards injected here -->
    </section>
  </footer>

  <!-- REUSABLE CARD TEMPLATE (Zero render cost until cloned) -->
  <template id="card-template">
    <article class="card" role="listitem" tabindex="0">
      <header class="card-header">
        <span class="card-stance"></span> <!-- REAL / FAKE / ACTION -->
        <span class="card-points"></span> <!-- +1 / +2 / +3 -->
      </header>
      <div class="card-art"></div>
      <h3 class="card-title"></h3>
      <p class="card-body"></p>
      <footer class="card-footer"></footer>
    </article>
  </template>

  <script type="module" src="js/main.js"></script>
</body>
</html>
```

---

## 3. CSS Architecture (`layout.css` & `cards.css`)

### Layout Rules (`layout.css`)
* **Shared Table (`#shared-table`):** Use CSS Grid (`grid-template-columns: 1.2fr 2fr`) to anchor the central News Card on the left and a `2x2` grid of Context Cards (`#context-grid`) on the right.
* **Player Hand (`#player-hand`):** Use Flexbox (`display: flex; justify-content: center; gap: 0.75rem;`) so cards scale smoothly across desktop and tablet viewports.

### Card Component Rules (`cards.css`)
* **Base Class + Data Attributes:** All cards share `.card`. Differentiate visual themes and states via `[data-type="..."]`, `[data-stance="..."]`, and `[data-selected="true"]`.
* **Paint Containment:** Apply `contain: layout style paint;` to `.card` so hover or selection animations do not trigger full-page reflows.

```css
.card {
  aspect-ratio: 2.5 / 3.5; /* Standard poker-sized playing card ratio */
  border-radius: 10px;
  border: 2px solid #1e293b;
  background: #f8fafc;
  contain: layout style paint;
  transition: transform 150ms cubic-bezier(0.2, 0, 0, 1);
  will-change: transform;
  cursor: pointer;
  user-select: none;
}

/* Card Type Themes */
.card[data-type="news"]     { border-color: #0f172a; background: #ffffff; }
.card[data-type="context"]  { border-color: #0284c7; }
.card[data-type="evidence"] { border-color: #334155; }
.card[data-type="action"]   { border-color: #7c3aed; background: #f5f3ff; }

/* Stance Badges */
.card[data-stance="FAKE"] .card-stance { background: #dc2626; color: #ffffff; }
.card[data-stance="REAL"] .card-stance { background: #16a34a; color: #ffffff; }

/* Selection State (GPU-composited only) */
.card[data-selected="true"] {
  transform: translateY(-16px);
  outline: 3px solid #2563eb;
}
```

---

## 4. Data Schema & Relational Rules (`cards.json`)

The physical game links Evidence Cards to table cards via specific investigative clues:
* **1-Point Evidence Cards** (`targetScope: "news"`): Evaluate internal features observable directly on the central **News Card** (e.g., `all_caps_title`, `missing_byline`, `suspicious_url`, `sensational_tone`).
* **2-Point Evidence Cards** (`targetScope: "context"`): Evaluate external source credibility shown on **Context Cards** (e.g., `unverified_social`, `missing_about_info`, `satire_disclaimer`, `biased_history`).
* **3-Point Evidence Cards** (`targetScope: "context"`): Evaluate external story verification shown on **Context Cards** (e.g., `no_other_coverage`, `manipulated_image`, `fact_check_false`, `unconfirmed_quotes`).

```json
{
  "news": [
    {
      "id": "NWS-gm",
      "newssite": "THE GM MIRROR",
      "url": "www.gmmirror.com",
      "title": "Goldie Shearling is a woolf in sheep's clothing!!! Rival candidate Bruce Bighorn has PROOF!",
      "author": null,
      "features": ["dramatic_punctuation", "all_caps_title", "missing_byline", "outrage_tone"]
    }
  ],
  "context": [
    {
      "id": "CTX-UP",
      "suit": "up_down",
      "title": "Source's Social Media Profile",
      "detail": "This source does NOT have a verified badge on Instagram.",
      "features": ["unverified_instagram"]
    },
    {
      "id": "CTX-HD",
      "suit": "herd",
      "title": "Other News Sources",
      "detail": "Nobody else has written about this story.",
      "features": ["no_other_coverage"]
    }
  ],
  "deck": [
    {
      "id": "EVI-ALCP",
      "type": "evidence",
      "stance": "FAKE",
      "points": 1,
      "targetScope": "news",
      "requiredFeature": "all_caps_title",
      "observation": "The title includes ALL CAPS.",
      "advice": "Fake news titles often rely on ALL CAPS to grab your attention."
    },
    {
      "id": "EVI-HD-nbdy",
      "type": "evidence",
      "stance": "FAKE",
      "points": 3,
      "targetScope": "context",
      "requiredFeature": "no_other_coverage",
      "observation": "Nobody else has written about this.",
      "advice": "If a story has been reported by multiple news outlets, including reputable sources, it's probably legit."
    },
    {
      "id": "ACT-Hk-1",
      "type": "action",
      "actionCode": "TRADE_HANDS",
      "title": "Hacked!",
      "description": "Select a player and trade hands with them."
    }
  ]
}
```

---

## 5. JavaScript Engine Specifications

### State Machine (`js/engine/state.js`)
Manage turn progression and rapid round resets through deterministic phase transitions:
* `TURN_ACTION`: Active player draws 1 card, plays 1 Action card, or drops a valid hand of Evidence cards.
* `ACTION_RESPONSE`: Brief window allowing opponents to play reactive Action cards (`Shutdown!` to cancel, `Mirror!` to reflect).
* `SHOWDOWN`: Triggered when a player drops evidence; all other players submit their highest-scoring consistent evidence hand (`all REAL` or `all FAKE`).
* `DEBATE`: Players may challenge an opponent's submitted Evidence card if they believe it does not match the active News or Context cards.
* `ROUND_END`: Winner receives round points; active News and Context cards rotate; players draw back up to 5 cards.

### Evidence Validation Logic (`js/engine/validator.js`)
Validation must run in $O(1)$ feature lookup time using a JavaScript `Set` derived from the active table state:

```javascript
export function validateEvidenceSet(selectedCards, activeNews, activeContext) {
  if (!selectedCards || selectedCards.length === 0) {
    return { valid: false, totalPoints: 0, invalidCards: [], reason: "Select at least one Evidence card." };
  }

  // Enforce uniform stance (all REAL or all FAKE) and reject Action cards
  const stances = new Set(selectedCards.map(c => c.stance));
  if (stances.size > 1 || stances.has(undefined)) {
    return { valid: false, totalPoints: 0, invalidCards: [], reason: "All cards in an evidence drop must share the same stance (REAL or FAKE)." };
  }

  // Build O(1) lookup set of all features currently visible on the table
  const tableFeatures = new Set([
    ...(activeNews?.features || []),
    ...activeContext.flatMap(ctx => ctx.features || [])
  ]);

  let totalPoints = 0;
  const invalidCards = [];

  for (const card of selectedCards) {
    if (tableFeatures.has(card.requiredFeature)) {
      totalPoints += card.points;
    } else {
      invalidCards.push(card.id);
    }
  }

  return {
    valid: invalidCards.length === 0,
    totalPoints,
    invalidCards,
    reason: invalidCards.length > 0 ? "One or more evidence cards do not apply to the active News or Context cards." : null
  };
}
```

### Supported Action Card Handlers (`js/engine/actions.js`)
Implement action effects as pure state transformations on `GameState`:
* `BREAKING_NEWS` (`ACT-Br`): Discard `activeNews`, draw new News card, keep `activeContext`.
* `CHANGING_EVIDENCE` (`ACT-Ch`): Replace 1 targeted slot in `activeContext` with a new Context card.
* `EXTRA_RESEARCH` (`ACT-Ex`): Append a 5th Context card to `activeContext` for the remainder of the round.
* `DRAW_2` (`ACT-D2`): Pop 2 cards from `drawPile` into active player's `hand`.
* `HACKED` (`ACT-Hk`): Swap `hand` arrays between active player and target opponent.
* `TAKE_YOUR_PICK` (`ACT-Pk`): Reveal target opponent's `hand` array; transfer 1 chosen card.
* `STEAL` (`ACT-St`): Transfer 1 random card from target opponent's `hand` without revealing.
* `RESET` (`ACT-Rs`): Move active player's `hand` to `discardPile`; draw 5 new cards.
* `REVEAL` (`ACT-Rv`): Set `targetPlayer.isHandPublic = true` until round end.
* `SKIP` (`ACT-Sk`): Advance `currentPlayerIndex` past the next player.
* `SHUTDOWN` (`ACT-Sd`): Cancel pending action on the resolution stack.
* `MIRROR` (`ACT-Mr`): Swap `sourcePlayerId` and `targetPlayerId` on pending action.

---

## 6. Directory Structure

```text
/lamboozled-web
├── AGENTS.md               # This Technical Design Document
├── index.html              # Semantic HTML5 layout & <template> definitions
├── css/
│   ├── layout.css          # CSS Grid table & Flexbox hand layout
│   └── cards.css           # Base .card styles, data-attribute themes, & transitions
└── js/
    ├── main.js             # Entry point & initialization
    ├── data/
    │   └── cards.json      # Master database of News, Context, Evidence, Action cards
    ├── engine/
    │   ├── state.js        # GameState store & Fisher-Yates deck shuffling
    │   ├── validator.js    # Stance & table-feature matching engine
    │   └── actions.js      # Pure state handlers for all 12 Action card types
    └── ui/
        ├── renderer.js     # <template> cloning & minimal DOM updates
        └── events.js       # Delegated click & keyboard accessibility handlers
```