# action-cards-spec.md — Deterministic State Mutations & Counter Logic

**Document Purpose:** Translates the verbatim `direction` text of all **12 unique Action cards** (`22` total deck copies) into deterministic `GameState` mutations, non-blocking single-screen UI prompts, reactive counter rules, and edge-case handlers for `js/engine/actions.js`.

**Rule Alignment (`docs/rules.txt` #3):** Playing an Action card is **non-terminal**. On their turn, the active player may **(A)** play an Action card *first*, and then **must** proceed to either **(B)** draw 1 card from the Evidence/Action deck OR **(C)** initiate **"The Drop"** on that exact same turn.

---

## 1. Execution Pipeline & Counter Window Rules

Every Action card played during a player's turn executes through a deterministic 4-step pipeline:

1. **Declare & Discard:**
   * Active player (`casterId`) selects an `ACT-*` card in hand and clicks **`[ Play Action ]`**.
   * The card is immediately removed from `players[casterId].hand` and pushed to `state.discardPile` (preventing it from being stolen, swapped, or re-drawn mid-resolution).
2. **Non-Blocking Target Selection (If Required):**
   * If the card requires a target (`targetPlayerId` or `targetContextIndex`), the UI highlights valid targets directly on the persistent `100dvh` board (e.g., pulsing outlines on opponent pills in the top header or Context cards in the upper table zone) without opening a blocking modal.
3. **Reaction Window (`ACTION_REACTION_WINDOW`):**
   * **Targeted Cards (`ACT-Hk`, `ACT-Pk`, `ACT-Rv`, `ACT-St`):** The targeted opponent (`targetPlayerId`) may respond with **`ACT-Mr` (*Mirror!*)** OR any opponent may respond with **`ACT-Sd` (*Shutdown!*)**.
   * **Global / Table / Self Cards (`ACT-Br`, `ACT-Ch`, `ACT-D2`, `ACT-Ex`, `ACT-Rs`, `ACT-Sk`):** Any opponent may respond with **`ACT-Sd` (*Shutdown!*)**. (*Mirror!* cannot be played because no specific opponent was targeted).
   * **Counter-Chain Resolution (LIFO Stack):**
     * A *Mirror!* (`ACT-Mr`) or *Shutdown!* (`ACT-Sd`) can itself be countered by another *Shutdown!* (canceling the counter).
     * A *Mirror!* reflected back onto the original caster can be *Mirrored* again if the caster also holds `ACT-Mr`.
4. **Resolve Mutation & Continue Active Turn:**
   * Once all eligible players pass (or the classroom facilitator advances the reaction prompt), `executeAction(state, pendingAction)` applies the state mutation.
   * **Turn Continuation (`rules.txt` #3):** Control returns to `casterId` in `PLAYER_TURN` (`hasPlayedAction = true`), requiring them to choose either **`[ Draw Card ]`** or **`[ DROP EVIDENCE! ]`** to finish their turn. *(Exception: If `casterId` played `ACT-Sk` and it was reflected back onto `casterId` via `ACT-Mr`, `casterId`'s turn ends immediately).*

---

## 2. Literal `direction`-to-State Mutation Contracts (All 12 Cards)

### Group A: Shared Table Modifiers (3 Cards, 1 Copy Each)

#### 1. `ACT-Br` — **Breaking News!** (`count: 1`)
* **Literal `direction`:** *"Discard the current News Card and draw a new one, keeping the same Context Cards."*
* **Requires Input:** None.
* **Counterable By:** `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Push `state.activeNews` to `state.newsDiscardPile`.
  2. Pop next card from `state.newsDeck` and assign to `state.activeNews`.
  3. `state.activeContext` remains unchanged.
* **Edge Case (Empty `newsDeck`):** Shuffle `state.newsDiscardPile` back into `state.newsDeck` before popping.

#### 2. `ACT-Ch` — **Changing Evidence!** (`count: 1`)
* **Literal `direction`:** *"The evidence for this news story has changed. Swap one of the Context Cards for a new one, while keeping the same News Card."*
* **Requires Input:** `targetContextIndex` (index `0..N-1` selected directly from the face-up Context cards on the persistent table).
* **Counterable By:** `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Remove `oldCtx = state.activeContext[targetContextIndex]` and push to `state.contextDiscardPile`.
  2. Pop next card from `state.contextDeck` and insert at `state.activeContext[targetContextIndex]`.
  3. `state.activeNews` remains unchanged.
* **Edge Case (Empty `contextDeck`):** Shuffle `state.contextDiscardPile` back into `state.contextDeck` before popping.

#### 3. `ACT-Ex` — **Extra Research!** (`count: 1`)
* **Literal `direction`:** *"Flip over another Context Card. This information is now available to use."*
* **Requires Input:** None.
* **Counterable By:** `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Pop `1` card from `state.contextDeck` and append to `state.activeContext` (expanding active table Context slots from `4` to `5` for the remainder of the current round).
  2. At round end, all active Context cards (`5`) are swept back into `contextDeck` for the Rule #6 full reshuffle.
* **Edge Case (Exhausted `contextDeck`):** If `state.contextDeck.length === 0`, shuffle `state.contextDiscardPile` into `state.contextDeck`. If all 8 Context cards are already face-up on the table, log an alert and allow the caster to draw 1 card from `state.drawPile` instead.

---

### Group B: Self / Hand Economy Modifiers (2 Cards, 5 Total Copies)

#### 4. `ACT-D2` — **Draw 2!** (`count: 3`)
* **Literal `direction`:** *"Draw two cards from the Evidence/Action Deck."*
* **Requires Input:** None.
* **Counterable By:** `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Pop up to `2` cards from `state.drawPile` (reshuffling `state.discardPile` if needed) and push into `state.players[casterId].hand`.
  2. Player then still completes Step B (draw 1 more card) or Step C (initiate The Drop) to end their turn.

#### 5. `ACT-Rs` — **Reset!** (`count: 2`)
* **Literal `direction`:** *"Discard your entire hand and draw 5 new cards."*
* **Requires Input:** None.
* **Counterable By:** `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Move all remaining cards in `state.players[casterId].hand` into `state.discardPile` (`ACT-Rs` was already discarded in Step 1).
  2. Clear any staged `.is-selected` card IDs for `casterId`.
  3. Pop `5` cards from `state.drawPile` into `state.players[casterId].hand`.
* **Edge Case (Empty Hand):** If `ACT-Rs` was the last card in hand, `0` additional cards are discarded and the player still draws `5` new cards.

---

### Group C: Targeted Opponent Modifiers (4 Cards, 8 Total Copies)

*(Note: If `targetPlayerId` counters with `ACT-Mr` **Mirror!**, swap `casterId` and `targetPlayerId` prior to executing the mutations below.)*

#### 6. `ACT-Hk` — **Hacked!** (`count: 2`)
* **Literal `direction`:** *"Select a player and trade hands with them."*
* **Requires Input:** `targetPlayerId` (`targetPlayerId !== casterId`).
* **Counterable By:** `ACT-Mr` (*Mirror!* — resolves as a no-op swap), `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Swap hand arrays: `[players[casterId].hand, players[targetPlayerId].hand] = [players[targetPlayerId].hand, players[casterId].hand]`.
  2. Clear staged `.is-selected` card IDs for both players.
  3. Preserve per-card or per-player `isHandRevealed` status on the hand contents if a hand was previously exposed via `ACT-Rv`.

#### 7. `ACT-Pk` — **Take Your Pick!** (`count: 2`)
* **Literal `direction`:** *"Select a player and look at their hand. Choose 1 card to take from them."*
* **Requires Input:**
  * Step 2 (Pre-Reaction): `targetPlayerId` (`targetPlayerId !== casterId`, `hand.length > 0`).
  * Step 4 (Post-Reaction): Display `players[targetPlayerId].hand` privately to `casterId` in the lower dock inspector $\rightarrow$ select `selectedCardId`.
* **Counterable By:** `ACT-Mr` (*Mirror!* — `targetPlayerId` instead views `casterId`'s hand and picks `1` card), `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Splice `selectedCardId` from `players[targetPlayerId].hand` and push into `players[casterId].hand`.
* **Edge Case (Empty Hands):** Opponents with `0` cards cannot be selected. If all opponents have `0` cards, `ACT-Pk` cannot be played.

#### 8. `ACT-Rv` — **Reveal!** (`count: 2`)
* **Literal `direction`:** *"Select a player who must reveal their hand to everyone."*
* **Requires Input:** `targetPlayerId` (`targetPlayerId !== casterId`).
* **Counterable By:** `ACT-Mr` (*Mirror!* — `casterId` must reveal their own hand to everyone instead), `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Set `state.players[targetPlayerId].isHandRevealed = true`.
  2. **Visibility & Duration Rule:** All cards currently in `players[targetPlayerId].hand` are rendered face-up in a compact read-only strip attached to their opponent pill in the top header until the end of the current round (resetting to `false` during Rule #6 round cleanup).

#### 9. `ACT-St` — **Steal!** (`count: 2`)
* **Literal `direction`:** *"Select a player and take 1 card from their hand, without looking at what they have."*
* **Requires Input:** `targetPlayerId` (`targetPlayerId !== casterId`, `hand.length > 0`).
* **Counterable By:** `ACT-Mr` (*Mirror!* — `targetPlayerId` takes `1` blind random card from `casterId`), `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Generate deterministic/seeded or PRNG index `randIdx = Math.floor(Math.random() * players[targetPlayerId].hand.length)`.
  2. Splice `stolenCard` from `players[targetPlayerId].hand` and push into `players[casterId].hand`.

---

### Group D: Turn Order & Reactive Counters (3 Cards, 6 Total Copies)

#### 10. `ACT-Sk` — **Skip!** (`count: 2`)
* **Literal `direction`:** *"The next player has to skip their turn."*
* **Requires Input:** None (implicitly targets `nextPlayerId = players[(currentPlayerIndex + 1) % players.length].id`).
* **Counterable By:** `ACT-Mr` (*Mirror!* — played by `nextPlayerId` to bounce the skip forward to `(currentPlayerIndex + 2) % players.length`, or back onto `casterId` in a 2-player game), `ACT-Sd` (*Shutdown!*).
* **State Mutation:**
  1. Increment `state.skipNextCount += 1`.
  2. When `casterId` completes their turn (via Draw or Drop), `advanceTurn()` skips over `skipNextCount` players in clockwise order and resets `skipNextCount = 0`.

#### 11. `ACT-Mr` — **Mirror!** (`count: 2`)
* **Literal `direction`:** *"If someone plays an Action Card against you, immediately play this card to turn the effect around on them."*
* **Play Timing:** **Out-of-Turn Reaction Only** (`isPlayableInNormalTurn: false`). Highlighted in hand only during `ACTION_REACTION_WINDOW` when `pendingAction.targetPlayerId === playerId`.
* **State Mutation:**
  1. Move `ACT-Mr` from responder's hand to `state.discardPile`.
  2. Swap `pendingAction.casterId` $\leftrightarrow$ `pendingAction.targetPlayerId`.
  3. Re-open `ACTION_REACTION_WINDOW` for the newly targeted player (in case they hold `ACT-Mr` or `ACT-Sd`).

#### 12. `ACT-Sd` — **Shutdown!** (`count: 2`)
* **Literal `direction`:** *"Play this card immediately in response to another player's Action Card to cancel its effects."*
* **Play Timing:** **Out-of-Turn Reaction Only** (`isPlayableInNormalTurn: false`). Highlighted for any opponent whenever `pendingAction !== null`.
* **State Mutation:**
  1. Move `ACT-Sd` from responder's hand to `state.discardPile`.
  2. Mark `pendingAction.cancelled = true` (or cancel the top reaction on the counter stack).
  3. If the root Action card is cancelled, no table/hand mutation occurs, and control returns to `casterId` to complete Step B (`Draw`) or Step C (`Drop`).

---

## 3. Classroom Mode vs. Multi-Device Reaction Handling

To support both multi-device classrooms (Chromebooks/tablets) and single-screen shared displays without breaking flow (`REQ-5.2`, `REQ-5.3`):

* **Multi-Device Sync Mode:** When an Action card is played, `ACTION_REACTION_WINDOW` displays a non-blocking banner in the Action Strip for eligible opponents (`[ Play Mirror! ]` / `[ Play Shutdown! ]` / `[ Pass ]`) with a configurable countdown (default `6s`, or untimed until all pass).
* **Single-Screen / Hot-Seat Mode:** Because opponent hands are concealed while the active player views the screen, `ACTION_REACTION_WINDOW` displays a quick table confirmation banner (`"Opponent Reaction Check: Does anyone play Mirror! or Shutdown!?"`) before executing the effect, preserving social table talk without exposing hidden hands.