# Architecture Decision Record & Session Log 03: Action Cards, Bot Permutations & Classroom A/B Architecture

**Date:** December 14, 2026  
**Project:** *LAMBOOZLED!* Digital Web Application (Professor Kuwata Classroom A/B Test — Variant B)  
**Preceding Log:** `docs/chats/02-pedagogy-and-card-taxonomy.md`  
**Status:** Finalized `docs/action-cards-spec.md`; Locked Zero-JSON DOM-as-Database, `100dvh` Single-Screen Layout, and Exhaustive AI Sheep Bot Action Permutations; Ready to Generate `docs/state-machine.md`

---

## 1. Summary of Architectural & Pedagogical Decisions

1. **Zero-`.json` / DOM-as-Database Portability (`index.html` as Single Source of Truth):**
   * Eliminated external `.json` data files entirely to guarantee frictionless GitHub syncing and offline classroom browser execution (zero `fetch()` or CORS dependencies).
   * Semantic HTML `<article class="card" data-card-id="..." data-stance="..." data-points="...">` nodes in `index.html` serve directly as the card registry, parsed once on boot via `document.querySelectorAll('.card')`.

2. **Hybrid Classroom Topology (1 Human Investigator vs. 2–3 Stateless AI Sheep Bots + Live Peer Debate):**
   * Designed specifically for tomorrow's Teachers College classroom A/B test ("Variant B") to balance zero-networking build speed with Dr. Literat & Dr. Chang's core pedagogical mandate of **human-to-human discourse**.
   * **Single Shared `100dvh` Screen:** 1 Human player competes against 2–3 AI Sheep Bots on one screen without turn-switching privacy curtains, while preserving the full **Peer Challenge, Debate & Classroom Voting** phase during *The Drop* so students gather around the screen and argue aloud over the evidence.

3. **Pedagogical State Decomposition:**
   * State machine phases map explicitly to **Hobbs’ & Literat’s Media Literacy Cycle**:
     1. `INVESTIGATE_ECOSYSTEM` (Round setup: 1 News Card + 4 Context Cards)
     2. `GATHER_AND_STRATEGIZE` (Turn loop: optional Action Card $\rightarrow$ Draw 1 or Stage Evidence)
     3. `THE_DROP_ARGUMENT` (Stance commitment + board reveal)
     4. `PEER_CHALLENGE_AND_VOTE` (Human classroom scrutiny of 1-point News claims & tiebreakers)
     5. `CONSENSUS_SCORING` (Additive point tally + round progression to 5 pts)

4. **Official `rules.txt` Mechanics Locked In:**
   * **Non-Terminal Action Cards (Rule #3):** Playing an Action Card does **not** end a player's turn; after resolving the Action Card, the active player still performs either **Draw 1 Card** or **The Drop**.
   * **Full Reshuffle Per Round (Rule #6):** Every new round reshuffles the entire 78-card Evidence/Action deck (dealing 5 fresh cards per player), reshuffles all 8 Context cards (dealing 4 face-up), and flips 1 new News card. Previous round winner goes first.
   * **Win Condition (Rule #5):** First player to **5 round points** wins.

5. **Single-Screen `100dvh` Persistent Layout (Anti-Popup Mandate):**
   * **Rejected Modal Popups & Micro-Cards:** Preserved simultaneous visibility of the 1 News Card, 4 Context Cards, and Player Hand so players never rely on short-term memory recall or squint at unreadable thumbnails.
   * **Two-Zone Viewport:** Top Zone (`~48%` height) holds compact opponent status pills + active News Card + 4 Context Cards; Bottom Zone (`~52%` height) holds the Action Strip + Player Hand with click-to-toggle `.is-selected` Drop Staging (`translateY(-16px)` + live point/stance badge) and non-blocking hover/tap zoom.

---

## 2. Exhaustive AI Sheep Bot Permutations for All 12 Action Cards (`ACT-*`)

Bots operate as **stateless board evaluators**: on each turn, a Bot scans its current `hand` against `activeNews` + `activeContexts`, plays at most 1 beneficial Action Card, and then either **Drops** (if best valid same-stance score $\ge 4$ pts or `hand.length >= 7`) or **Draws 1 card**.

### A. Self & Turn-Order Cards
* **`ACT-D2` (*Draw 2!*):**
  * **Bot plays:** Draws 2 cards from Evidence/Action deck; logs action.
  * **Human plays:** Draws 2 cards; returns to `Draw or Drop` decision.
* **`ACT-Rs` (*Reset!*):**
  * **Bot plays:** Triggered only if Bot's best valid same-stance score `< 2 pts`. Discards entire hand, draws 5 new cards.
  * **Human plays:** Discards entire hand, draws 5 new cards; returns to `Draw or Drop`.
* **`ACT-Sk` (*Skip!*):**
  * **Bot plays:** Advances turn index past next seat (`(turnIndex + 2) % players.length`).
  * **Human plays:** Advances turn index past next seat; returns to `Draw or Drop`.

### B. Shared Table Modifiers
* **`ACT-Br` (*Breaking News!*):**
  * **Bot plays:** Triggered only if Bot holds `0` playable Evidence cards for the current board. Discards active News Card, flips a new one (keeps 4 Context Cards).
  * **Human plays:** Discards active News Card, flips a new one; returns to `Draw or Drop`.
* **`ACT-Ch` (*Changing Evidence!*):**
  * **Bot plays:** Identifies a face-up Context Card matching none of its hand cards and swaps it for a new card from the Context deck.
  * **Human plays:** Clicks 1 of the 4 face-up Context Cards to swap it out; returns to `Draw or Drop`.
* **`ACT-Ex` (*Extra Research!*):**
  * **Bot plays:** Flips 1 additional Context Card face-up (expands table from 4 to 5 active suits).
  * **Human plays:** Flips 1 additional Context Card face-up; returns to `Draw or Drop`.

### C. Targeted Opponent Actions
* **`ACT-Hk` (*Hacked!* — Trade hands):**
  * **Bot plays:** Triggered if Bot's playable score `< 3 pts` and an opponent has more cards. Targets player with largest hand (preferring Human on ties) and swaps `bot.hand` $\leftrightarrow$ `target.hand`.
  * **Human plays:** Clicks target Bot pill in header; swaps `human.hand` $\leftrightarrow$ `targetBot.hand`. Stateless Bot automatically evaluates its newly swapped hand on its next turn.
* **`ACT-Pk` (*Take Your Pick!* — Look at hand & take 1 card):**
  * **Bot plays:** Inspects target's hand and takes the highest-point valid Evidence card matching the Bot's best stance (or an Action card if none match). Logs stolen card name.
  * **Human plays:** Clicks target Bot pill $\rightarrow$ target Bot's hand flips face-up temporarily $\rightarrow$ Human clicks 1 card to take, remaining cards flip face-down.
* **`ACT-St` (*Steal!* — Blindly take 1 card):**
  * **Bot plays:** Targets player with largest non-empty hand and takes 1 card at a random index.
  * **Human plays:** Clicks target Bot pill $\rightarrow$ takes 1 random card blindly from `targetBot.hand`.
* **`ACT-Rv` (*Reveal!* — Reveal hand to everyone):**
  * **Bot plays:** Targets a player (preferring Human) and sets `target.isRevealed = true` until that target's next turn completes.
  * **Human plays:** Clicks target Bot pill $\rightarrow$ sets `targetBot.isRevealed = true` (displayed in top/inspector strip) until that Bot's next turn completes.

### D. Reactive Counter Cards (Max 1 Reaction Per Action; No Recursive Chaining)
* **`ACT-Sd` (*Shutdown!* — Cancel any Action Card):**
  * **Bot holds `ACT-Sd`:** Auto-plays immediately (`100%` when targeted by *Hacked!*, *Take Your Pick!*, or *Steal!*; `50%` on table modifiers), discards both cards, flashes `"SHUTDOWN!"` banner, and cancels the Action.
  * **Human holds `ACT-Sd`:** Action Strip displays a 4-second non-blocking prompt (`[ Play Shutdown! ]` / `[ Let it Resolve ]`) whenever a Bot plays an Action Card.
* **`ACT-Mr` (*Mirror!* — Reflect targeted Action Card back onto attacker):**
  * **Scope:** Applies strictly to direct-target cards (`ACT-Hk`, `ACT-Pk`, `ACT-Rv`, `ACT-St`).
  * **Bot holds `ACT-Mr`:** Auto-plays immediately when targeted by Human and executes the Action with `attacker` and `target` swapped.
  * **Human holds `ACT-Mr`:** Action Strip displays `[ Play Mirror! ]` / `[ Let it Resolve ]` when targeted by a Bot; clicking *Mirror!* reverses `attacker` and `target` so the Human executes the card against that Bot.

---

## 3. Artifacts Created & Next Step

* **Completed:** `docs/card-taxonomy.md`, `docs/chats/02-pedagogy-and-card-taxonomy.md`, `docs/action-cards-spec.md`, and this `chat_log_03`.
* **Immediate Next Step:** Generate **`docs/state-machine.md`** codifying the minimal-JS pedagogical state machine, DOM-as-Database loader, and AI Sheep Bot turn loop for tomorrow's A/B test.