# Chat Log 01: Technical Design Document & Pedagogy Spec Setup

**Date:** December 14, 2026  
**Project:** *LAMBOOZLED!* Web Application  
**Topic:** Translating educational game design research (Literat et al., 2021; Aleven et al., 2010; Gee, 2004; Hobbs, 2010) into a decoupled HTML5/CSS3/Vanilla JS Technical Design Document (TDD) and setting up the `/docs` specification workflow.

---

## 1. Key Terminology & Architectural Decisions Made

1. **TDD (Technical Design Document):**
   * Defined as the pre-coding architectural blueprint mapping out DOM structure, CSS conventions, data schemas, and engine logic before writing application code (distinct from *Test-Driven Development*, which refers to writing automated unit tests prior to implementation).
2. **State-Driven UI (Single Source of Truth):**
   * Game state lives exclusively in a centralized JavaScript `GameState` object (`phase`, `round`, `activeNews`, `activeContext`, `players`, `drawPile`).
   * The DOM acts strictly as a reactive view layer using `<template>` cloning (`#card-template`) to support rapid multi-round resets without memory leaks.
3. **HTML5 Semantic Landmarks & `data-*` Attributes:**
   * Avoid generic `<div>` soup. Map DOM containers to physical game zones: `#game-hud`, `#shared-table` (`#news-slot` + 4 `.context-slot` elements), `#showdown-arena`, and `#player-dock` (`#action-controls` + `#player-hand`).
   * Use a single base `.card` class paired with HTML5 data attributes (`data-type`, `data-stance`, `data-selected`) rather than redundant modifier classes (e.g., `.card-context`). This adheres to DRY CSS principles and allows unified JS event delegation (`e.target.closest('.card')`).
4. **O(1) Relational Validation Engine:**
   * Instead of hardcoded string comparisons, News and Context cards expose deterministic feature tags (e.g., `all_caps_title`, `unverified_instagram`, `no_other_coverage`).
   * `validateEvidenceSet()` builds a `Set` of active table features and validates 1-pt (News) and 2–3-pt (Context) Evidence cards in $O(1)$ lookup time while enforcing uniform stance (`all REAL` or `all FAKE`).
5. **Documentation & Chat Archive Structure:**
   * Created `AGENTS.md` at the project root as the master Technical Design Document.
   * Established `/docs` for non-runtime reference specs (`rules.txt`, `pedagogy-constraints.md`, `card-taxonomy.md`, `action-cards-spec.md`, `state-machine.md`).
   * Established `/docs/chats/` to archive design session logs as Architecture Decision Records (ADRs).

---

## 2. Directory Structure

```text
/lamboozled-web
├── AGENTS.md                   # Master Technical Design Document for coding agents
├── index.html                  # Semantic layout & <template> definitions
├── /docs
│   ├── rules.txt               # Canonical physical card game rules
│   ├── pedagogy-constraints.md # Research-backed UX/gameplay guardrails (In Progress)
│   ├── card-taxonomy.md        # Master registry of feature tags, point tiers, & stances
│   ├── action-cards-spec.md    # State mutations & edge cases for Action cards
│   ├── state-machine.md        # Phase transitions, debate/challenge mode, & reshuffle rules
│   └── /chats                  # Session decision logs
│       └── 01-tdd-and-pedagogy-setup.md
├── /css
│   ├── layout.css              # CSS Grid table & Flexbox hand layout
│   └── cards.css               # Base .card styles, data-attribute themes, & transitions
└── /js
    ├── main.js                 # Entry point & initialization
    ├── data/
    │   └── cards.json          # Master database of News, Context, Evidence, Action cards
    ├── engine/
    │   ├── state.js            # GameState store & Fisher-Yates deck shuffling
    │   ├── validator.js        # Stance & table-feature matching engine
    │   └── actions.js          # Pure state handlers for Action cards
    └── ui/
        ├── renderer.js         # <template> cloning & minimal DOM updates
        └── events.js           # Delegated click & keyboard accessibility handlers
```

---

## 3. Step-by-Step Documentation Roadmap

1. **`AGENTS.md`** *(Completed)* — Master Technical Design Document.
2. **`/docs/rules.txt`** *(Existing)* — Canonical physical card game rules.
3. **`/docs/pedagogy-constraints.md`** *(In Progress)* — Extracted from primary research via NotebookLM.
4. **`/docs/card-taxonomy.md`** *(Next)* — Master registry of `requiredFeature` tags, point tiers, and stances.
5. **`/docs/action-cards-spec.md`** *(Planned)* — Deterministic state mutations and edge cases for all Action cards.
6. **`/docs/state-machine.md`** *(Planned)* — Turn phases, debate/challenge resolution, and deck reshuffle rules.

---

## 4. Active NotebookLM Prompt (For `pedagogy-constraints.md`)

> Based strictly on the academic papers in this notebook (specifically Literat et al., 2021 on *LAMBOOZLED!*, Aleven et al., 2010, Gee, 2004, and Hobbs, 2010—ignoring any personal coding notes), extract every pedagogical requirement, instructional principle, and design tension that must be preserved when building a web version of *LAMBOOZLED!*.
>
> Do NOT summarize the papers or discuss abstract game theory. Organize your findings into concrete software engineering requirements across these six areas:
>
> 1. **Knowledge Deployment & Skill Parity (Aleven et al. & Literat et al.):** How must the software differentiate and reward *declarative knowledge* (1-point internal news features: title, URL, byline) versus *procedural knowledge* (2- and 3-point external context verification: source identity/bias/motivations and story triangulation)? Why must the game engine prohibit *Rock-Paper-Scissors*-style skill hierarchies where one media literacy strategy automatically beats another?
> 2. **Game-Based Learning Principles (Gee, 2004):** How must the UI and game loop preserve *Sandbox* (low-stakes practice), *Fish Tank* (the simplified, fictional sheep town of Green Meadows), *Systems Thinking* (evaluating news inside an ecosystem of 4 context cards), *Skills as Strategies* (assembling multi-card "hands of evidence"), and *Cycles of Expertise* (rapid, repeated short rounds)?
> 3. **Media Literacy & Social Discourse Principles (Hobbs, 2010):** How must the digital experience preserve Hobbs' three tenets: (a) *Reading, viewing, listening, and discussing* (including reading evidence aloud/displaying clear evidence arguments and enabling peer challenges/debates/voting over applicability), (b) *Gaming, simulation, and role-playing*, and (c) *Close analysis* of authorial bias and sociocultural construction of "real" vs. "fake" news?
> 4. **Navigating Design Tensions:** How must the app resolve the three tensions identified by Literat et al.:
>    * *Non-political abstraction vs. youth relevance:* Keeping the depoliticized Green Meadows sheep narrative (avoiding partisan real-world news and ephemeral trends/memes) while remaining engaging for middle/high schoolers.
>    * *Youth fun vs. educator rigor:* Keeping core gameplay non-didactic and fast-paced while providing optional teacher scaffolding (learning objectives, post-game reflection/debriefing prompts, and student card-creation artifacts).
>    * *Simplicity vs. depth:* Keeping mechanics lightweight enough for quick onboarding while achieving depth through multi-round repetition.
> 5. **Classroom Implementation Constraints:** What technical parameters are required to support variable class lengths, flexible group sizes (2–6 individual players/pairs, up to 12 players), and low-resource classroom hardware?
> 6. **Digital Adaptation Guardrails (Anti-Patterns):** Based on the authors' warnings about transitioning *LAMBOOZLED!* into a digital experience (e.g., avoiding mere replication without harnessing digital affordances, avoiding auto-highlighting answers, and maintaining a depoliticized, non-trend-dependent setting), what digital shortcuts or UI features (such as pre-set "correct" answers independent of table context, auto-highlighting valid cards, or over-automating social debate) must be explicitly forbidden?