# Project Instructions — LAMBOOZLED! (Variant B)

## Goal & Coding Target
- Build a portable, single-screen (`100dvh`) digital web adaptation of *LAMBOOZLED!* (1 Human Investigator vs. 2–3 stateless AI Sheep Bots + live classroom debate) for GitHub Pages and offline browser execution.
- Use plain semantic HTML (`index.html`), CSS (`style.css`), and minimal vanilla  ECMAScript Modules (`/js`).
- **Zero `.json` files:** Hydrate all 101 cards directly from `<article class="card">` elements in `index.html` (`DOM-as-Database`). Never use `fetch()` for card data.

## Canonical Specification References
Before modifying markup, styles, or game logic, read and strictly follow these four specifications in `/docs`:
- **[Pedagogy Frame](docs/lamboozled_pedagogy_frame.md):** Media literacy guardrails (Gee's Principles, Hobbs' 5 Competencies, additive scoring without trump hierarchies, and mandatory peer Challenge/Vote discourse).
- **[Card Taxonomy Spec](docs/lamboozled_card_taxonomy_spec.md):** Master 101-card registry, ID casing semantics, boolean `stance` (`true` = REAL, `false` = FAKE), Type 1 News feature tags, and Action card copy weights.
- **[Action Cards Spec](docs/lamboozled_action_cards_spec.md):** Deterministic state mutations for all 12 `ACT-*` cards from their literal `direction` fields, non-terminal Rule #3 turn continuation, and 1-step *Mirror!* / *Shutdown!* reactions.
- **[State Machine Spec](docs/lamboozled_state_machine_spec.md):** DOM-as-Database hydration, the 6-state pedagogical finite state machine, Rule #6 full-deck round reshuffles, and stateless AI Sheep Bot evaluation.

## Core Guardrails & Boundaries
- **Single-Screen Persistent Layout:** Lock viewport to `height: 100dvh; overflow: hidden;` with zero modal popups so the active News Card, 4 Context Cards, and Player Hand stay visible simultaneously.
- **Relative Asset Paths:** Always use relative paths (`./svg/...`, `./docs/...`) so assets resolve cleanly on GitHub Pages subpaths.
- **Follow Official Rules:** Refer to [rules.txt](docs/rules.txt) for canonical gameplay mechanics. Do not invent card text, point values, or hidden bot memory.