# state-machine.md — Pedagogical Finite State Machine & Minimal-JS Engine

**Document Purpose:** Canonical state-transition, DOM-as-Database hydration, and stateless AI Sheep Bot architecture for *LAMBOOZLED!* (Variant B Classroom A/B Prototype). Designed for zero external `.json` files, minimal vanilla JavaScript (`js/engine/state.js`), explicit HTML semantics, and a single-screen `100dvh` persistent layout.

---

## 1. Zero-JSON DOM-as-Database Hydration (`BOOT`)

To eliminate `fetch()` calls, CORS errors, and duplicate data files on GitHub Pages, `index.html` serves as the single source of truth.

### 1.1 Semantic HTML Card Contract
Every card template in `<template id="card-registry">` (or hidden registry container in `index.html`) declares explicit semantic attributes:

```html
<article class="card"
  data-card-id="EVI-AD-fk"
  data-class="Evidence"
  data-suit="angel_devil"
  data-stance="false"
  data-points="2"
  data-count="1"
  data-feature="">
  <!-- Existing card markup & SVG -->
</article>
```

### 1.2 Boot Hydration Algorithm (`hydrateDeckFromDOM()`)
1. Query all `[data-card-id]` elements once on `DOMContentLoaded`.
2. Parse each element into a lightweight immutable descriptor (`id`, `cardClass`, `suit`, `stance` parsed as `true` / `false` / `null`, `points` as integer, `feature`, and `templateEl`).
3. Expand each descriptor by `Number(el.dataset.count || 1)` (spawning the 22 probability-weighted Action cards alongside 56 Evidence cards = **78-card `drawDeck`**, plus **15 `newsDeck`** and **8 `contextDeck`**).

---

## 2. Canonical `GameState` Shape

```javascript
const GameState = {
  phase: 'INVESTIGATE_ECOSYSTEM', // Pedagogical FSM state
  roundNumber: 1,
  targetScore: 5,                 // Rule #5: First to 5 round points wins
  turnIndex: 0,                   // Index into players[]
  hasPlayedActionThisTurn: false, // Rule #3: Non-terminal Action card flag
  skipNextCount: 0,               // Incremented by ACT-Sk

  // Shared Table Pools (Persistent 100dvh Upper Zone)
  newsDeck: [],
  newsDiscard: [],
  activeNews: null,               // 1 face-up News Card
  contextDeck: [],
  contextDiscard: [],
  activeContexts: [],             // 4 face-up Context Cards (5 if ACT-Ex active)

  // Player Draw Pool
  drawDeck: [],                   // 78 shuffled Evidence + Action instances
  drawDiscard: [],

  // Participants (Index 0 = Human Classroom Seat; Indices 1..3 = Stateless AI Sheep Bots)
  players: [
    {
      id: 'human',
      name: 'Investigator (You)',
      isBot: false,
      score: 0,
      hand: [],
      stagedCardIds: [],          // Click-to-toggle .is-selected cards for The Drop
      submittedEvidence: [],      // Locked cards during THE_DROP_ARGUMENT
      submittedStance: null,      // true (REAL) | false (FAKE)
      isHandRevealed: false       // Set true by ACT-Rv until player's next turn ends
    }
    // ... 2 to 3 AI Sheep Bots with identical schema
  ],

  // Transient Resolution State
  pendingAction: null,            // { card, casterId, targetPlayerId, targetContextIdx }
  challengedPlayerId: null,       // Active peer challenge target during PEER_CHALLENGE_AND_VOTE
  statusBanner: ''                // Non-blocking live-region feedback text
};
```

---

## 3. Pedagogical Finite State Machine (Hobbs & Literat Cycle)

Every state name directly reflects the media-literacy cognitive step students perform on screen:

```
[BOOT]
  │
  ▼
[INVESTIGATE_ECOSYSTEM]  ◄───────────────────────────┐ (Rule #6: Full Reshuffle)
  │ (Deal 1 News, 4 Contexts, 5 cards/player)        │
  ▼                                                  │
[GATHER_AND_STRATEGIZE] ◄──┐ (Next player turn)      │
  │                        │                         │
  ├─► (Optional: Play ACT) ─► [ACTION_REACTION] ──┐  │
  │                                               │  │
  ├─► (Option B: Draw 1 Card) ────────────────────┘  │
  │                                                  │
  └─► (Option C: Click "DROP EVIDENCE!")             │
        │                                            │
        ▼                                            │
[THE_DROP_ARGUMENT]                                  │
  │ (All players reveal best same-stance sets)       │
  ▼                                                  │
[PEER_CHALLENGE_AND_VOTE]                            │
  │ (Classroom debate on shaky 1-pt News claims)     │
  ▼                                                  │
[CONSENSUS_SCORING] ─────────────────────────────────┘
  │ (If any player.score >= targetScore)
  ▼
[GAME_OVER]
```

### State 1: `INVESTIGATE_ECOSYSTEM` (Round Setup — Rule #6)
* **Entry Action:**
  1. Recombine and Fisher-Yates shuffle all **78** Evidence/Action cards into `drawDeck` (`drawDiscard = []`).
  2. Recombine and shuffle all **8** Context cards into `contextDeck` (`contextDiscard = []`); deal **4** face-up into `activeContexts`.
  3. Pop **1** card from `newsDeck` into `activeNews` (reshuffling `newsDiscard` only if `newsDeck` is empty).
  4. Deal **5** cards to each player's `hand`; reset `stagedCardIds = []`, `submittedEvidence = []`, `isHandRevealed = false`, and `hasPlayedActionThisTurn = false`.
  5. Set `turnIndex` to the previous round's winner (`0` in Round 1).
* **Transition:** Automatically transitions to `GATHER_AND_STRATEGIZE` after initial board render.

### State 2: `GATHER_AND_STRATEGIZE` (Active Player Turn — Rule #3)
* **UI Rendering (`100dvh`):**
  * **Human Turn (`turnIndex === 0`):**
    * Clicking an Evidence card in hand toggles its ID in `stagedCardIds` (`translateY(-16px)` + `.is-selected`), enforcing **same-stance homogeneity** (selecting a `FAKE` card automatically deselects `REAL` cards so illegal mixed hands cannot be staged).
    * Action Strip enables `[ Play Action ]` (if an `ACT-*` card is selected and `!hasPlayedActionThisTurn`), `[ Draw 1 Card ]`, and `[ DROP EVIDENCE! ]` (if `stagedCardIds.length >= 1`).
  * **AI Sheep Bot Turn (`turnIndex > 0`):**
    * Runs stateless `evaluateBotTurn(bot, state)` after a `750ms` visual pacing delay so students can read the board.
* **Transitions:**
  * **Play Action Card:** Moves card to `drawDiscard`, sets `hasPlayedActionThisTurn = true`, sets `pendingAction`, and transitions to `ACTION_REACTION`.
  * **Draw 1 Card (Option B):** Pops 1 card from `drawDeck` into `activePlayer.hand`, clears `isHandRevealed` for the active player, advances `turnIndex` (respecting `skipNextCount`), and stays in `GATHER_AND_STRATEGIZE`.
  * **Drop Evidence (Option C):** Transitions to `THE_DROP_ARGUMENT`.

### State 3: `ACTION_REACTION` (Counter Window & Mutation Execution)
* **Counter Resolution (Max 1 Reaction Per Action; No Recursive Chaining):**
  1. **If Human played Action targeting a Bot:**
     * Check if target Bot holds `ACT-Mr` (*Mirror!*) or `ACT-Sd` (*Shutdown!*), or if any Bot holds `ACT-Sd` on a table modifier (`100%` trigger on *Hacked!*, *Take Your Pick!*, *Steal!*; `50%` on table modifiers).
     * If triggered, Bot immediately discards the counter card, flashes `"SHUTDOWN!"` or `"MIRROR!"` in `statusBanner`, and either cancels `pendingAction` or swaps `casterId` $\leftrightarrow$ `targetPlayerId`.
  2. **If Bot played Action:**
     * If Human holds `ACT-Sd` (any Action) or `ACT-Mr` (when Human is `targetPlayerId`), display non-blocking buttons `[ Play Mirror! ]` / `[ Play Shutdown! ]` / `[ Let it Resolve ]` in the Action Strip for 4 seconds.
* **Mutation & Return:**
  * Execute `applyActionMutation(state, pendingAction)` per `docs/action-cards-spec.md`.
  * Clear `pendingAction` and return to `GATHER_AND_STRATEGIZE` for the **same `turnIndex`** (Rule #3: player must now either Draw 1 card or Drop Evidence; exception: if `ACT-Sk` was mirrored back onto `casterId`, advance turn immediately).

### State 4: `THE_DROP_ARGUMENT` (Showdown Reveal — Rule #4)
* **Entry Action:**
  1. **Dropper Commitment:** The player who initiated The Drop locks in their `stagedCardIds` (or Bot's highest-scoring valid same-stance set) as `submittedEvidence` and `submittedStance`.
  2. **Forced Table Reveal:** Every other player automatically reveals their best valid same-stance Evidence set (Human selects theirs if Human did not initiate The Drop; Bots auto-select via `findBestValidSet(bot.hand, state)`).
  3. **Render Showdown Strip:** All players' `submittedEvidence` cards and raw additive point totals (`1 pt` + `2 pt` + `3 pt`) are displayed side-by-side beneath the News & Context cards.
* **Transition:** Transitions immediately to `PEER_CHALLENGE_AND_VOTE`.

### State 5: `PEER_CHALLENGE_AND_VOTE` (Hobbs' Social Discourse — Rule #5)
* **Pedagogical Purpose:** Prevents silent algorithmic scoring so students practice oral argumentation and close reading of 1-point News claims.
* **UI Controls (Non-Blocking Action Strip):**
  * Each revealed player tray displays a `[ Challenge Claim ]` toggle button alongside a `[ Confirm & Score Round ]` button.
  * Clicking `[ Challenge Claim ]` on any player (human or bot) highlights their `submittedEvidence` cards so the class can debate whether the 1-point News observations or Context suits genuinely apply.
  * Facilitator/students can toggle individual challenged cards as **`[ Overruled (0 pts) ]`** or **`[ Upheld ]`** based on classroom consensus/vote.
* **Transition:** Clicking `[ Confirm & Score Round ]` transitions to `CONSENSUS_SCORING`.

### State 6: `CONSENSUS_SCORING` (Additive Tally & Victory Check — Rules #5 & #6)
* **Entry Action:**
  1. Sum `points` of all upheld `submittedEvidence` cards per player.
  2. Identify highest total score:
     * **Single Winner:** Award `+1` round point (`winner.score += 1`); set `nextRoundStarter = winnerIndex`.
     * **Tie (Rule #5):** Prompt outside tiebreaker or award `+1` round point to each tied player (`tiedPlayer.score += 1`).
  3. Check victory condition: `players.some(p => p.score >= state.targetScore)`.
* **Transitions:**
  * If `score >= targetScore` $\rightarrow$ `GAME_OVER`.
  * Otherwise $\rightarrow$ increment `roundNumber` and transition to `INVESTIGATE_ECOSYSTEM` (Rule #6 full reshuffle).

---

## 4. Stateless AI Sheep Bot Decision Heuristic (`evaluateBotTurn`)

Because Bots maintain **zero hidden memory** across turns, `ACT-Hk` (*Hacked!*) and `ACT-Ch` (*Changing Evidence!*) work cleanly with zero extra state:

```javascript
function findBestValidSet(hand, state) {
  const activeSuits = new Set(state.activeContexts.map(c => c.suit));
  const newsFeatures = new Set((state.activeNews.dataset.feature || '').split(',').filter(Boolean));

  const validEvidence = hand.filter(c => {
    if (c.cardClass !== 'Evidence') return false;
    if (c.points === 1) return newsFeatures.has(c.feature);
    return activeSuits.has(c.suit);
  });

  const realCards = validEvidence.filter(c => c.stance === true);
  const fakeCards = validEvidence.filter(c => c.stance === false);
  const realPts = realCards.reduce((sum, c) => sum + c.points, 0);
  const fakePts = fakeCards.reduce((sum, c) => sum + c.points, 0);

  return realPts >= fakePts
    ? { stance: true, cards: realCards, points: realPts }
    : { stance: false, cards: fakeCards, points: fakePts };
}
```

### Bot Action Priority Order (Max 1 Action Per Turn)
1. **Evaluate Current Hand:** Run `best = findBestValidSet(bot.hand, state)`.
2. **Optional Action Play (if `!hasPlayedActionThisTurn`):**
   * If `best.points === 0` and holds `ACT-Br` (*Breaking News!*): play `ACT-Br`.
   * Else if `best.points < 2` and holds `ACT-Rs` (*Reset!*): play `ACT-Rs`.
   * Else if holds `ACT-D2` (*Draw 2!*) or `ACT-Ex` (*Extra Research!*): play it to expand options.
   * Else if `best.points < 3` and holds `ACT-Hk` (*Hacked!*) while an opponent has `>= 5` cards: target opponent with largest hand.
   * Else if holds `ACT-Pk` (*Take Your Pick!*) or `ACT-St` (*Steal!*): target leader or Human player.
   * Else if holds `ACT-Ch` (*Changing Evidence!*) and has an unplayed Type 2/3 card in hand: swap a non-matching Context card.
   * Else if holds `ACT-Rv` (*Reveal!*) or `ACT-Sk` (*Skip!*): target Human or next seat.
3. **Terminal Turn Choice (Rule #3):**
   * Re-evaluate `best = findBestValidSet(bot.hand, state)`.
   * If `best.points >= 4` OR (`best.points >= 2` && `bot.hand.length >= 7`), **initiate `THE_DROP_ARGUMENT`**.
   * Otherwise, **Draw 1 Card** and end turn.

---

## 5. Minimal-JS Implementation Map for Variant B Prototype

| Module | Target LOC | Responsibility |
| :--- | :--- | :--- |
| `js/engine/state.js` | ~140 LOC | `hydrateDeckFromDOM()`, `GameState`, and the 6-state pedagogical FSM transitions. |
| `js/engine/actions.js` | ~110 LOC | Literal `direction` state mutations for all 12 `ACT-*` cards + 1-step `ACT-Mr`/`ACT-Sd` reactions. |
| `js/engine/bot.js` | ~75 LOC | `findBestValidSet()` and stateless `evaluateBotTurn()` heuristic. |
| `js/ui/render.js` | ~130 LOC | Single-screen `100dvh` DOM binding, click-to-stage `.is-selected` toggles, and `PEER_CHALLENGE_AND_VOTE` controls. |