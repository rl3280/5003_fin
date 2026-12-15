# Chat Log 02: Pedagogy Extraction & Card Taxonomy Finalization

**Date:** December 14, 2026  
**Project:** *LAMBOOZLED!* Web Application  
**Preceding Log:** `docs/chats/01-tdd-and-pedagogy-setup.md`  
**Topic:** Executing the split NotebookLM research prompt on Literat et al. (2021) to generate `docs/pedagogy-constraints.md`, reconciling the 101-card master dataset (`card_annotations.csv` + `index.html` + `/svg`), locking in boolean/nomenclature standards, and generating `docs/card-taxonomy.md`.

---

## 1. Completed Milestones Since Chat Log 01

### 1.1 `docs/pedagogy-constraints.md` *(Completed)*
* **Method:** Executed the two-part research extraction prompt in NotebookLM against the primary peer-reviewed paper (*Literat, Chang, Eisman, & Gardner, 2021, JMLE*) alongside foundational frameworks (*Aleven et al., 2010; Gee, 2004; Hobbs, 2010*).
* **Key Requirements Codified (`REQ-1.1` through `REQ-5.3`):**
  * **Dual-Knowledge & Skill Parity:** Separated 1-pt declarative News checks (`targetScope: "news"`) from 2-pt source-level and 3-pt story-level procedural Context checks (`targetScope: "context"`), scored additively with **zero Rock-Paper-Scissors trump hierarchies**.
  * **Gee's Principles:** Preserved the depoliticized **Green Meadows** sheep-town narrative (*Sandbox* & *Fish Tank*), 4-Context-Card ecosystem (*Systems Thinking*), multi-card evidence sets (*Skills as Strategies*), and rapid multi-round loops (*Cycles of Expertise*).
  * **Hobbs' Social Discourse:** Enforced legible read-aloud argument cards and an explicit post-submission **Challenge, Debate & Voting** overlay rather than silent automated scoring.
  * **Explicit Anti-Patterns:** Prohibited hardcoding `isReal: true/false` on News cards, auto-highlighting valid cards in players' hands, removing social debate, or injecting mid-turn didactic popups.

### 1.2 Master Deck Reconciliation & Schema Decisions
Cross-referenced the 101-row `card_annotations.csv` against `index.html`, `style.css`, and the 8 `/svg` vector assets, locking in the following engineering standards:
1. **Boolean Veracity (`stance`):** Standardized on JavaScript booleans (`true` $\rightarrow$ `REAL`, `false` $\rightarrow$ `FAKE`, `null` for non-evidence cards) to match `index.html` (`data-stance="true|false"`) and eliminate string-casing bugs.
2. **Suit Normalization:** Normalized all `up/down` strings to `up_down` across Context and Evidence records.
3. **Complete 56-Card Evidence Pool:** Included the 5 CSV-only Evidence cards (`EVI-HD-nbdy`, `EVI-MR-octxn`, `EVI-MR-real`, `EVI-MR-octx`, `EVI-MS-wlwtn`) using existing `/svg` assets, renamed the duplicate `TRUE` `EVI-UP-twtn` row to `EVI-UP-twt`, and removed duplicate `EVI-SR-trs` from `index.html`.
4. **News Standardization:** Standardized on CSV IDs and URLs (`NWS-grmdp` and `http://greenmeadowsinquirer.com`) and mapped all 15 News cards to deterministic Type 1 `features: []` tags.
5. **Probability-Weighted Action Cards:** Stored 12 unique Action card templates with explicit `"count"` multipliers (`1`, `2`, or `3`) that expand at runtime into all **22 physical deck copies** (78-card draw pile = 56 Evidence + 22 Action).
6. **ID Casing Semantics:** Documented the structural casing convention (`CTX-<SUIT>` all-caps, `EVI-<SUIT>-<slug>` all-caps suit + lowercase slug, `EVI-<slug>` lowercase Type 1 check with `EVI-ALCP` legacy exception, `NWS-<outlet>` lowercase abbreviation, and `ACT-<Code>` TitleCase mechanic).

### 1.3 `docs/card-taxonomy.md` *(Completed)*
* Generated and finalized the complete registry covering all 101 cards, suit mappings, 15-card News feature matrix, Type 1–3 Evidence tables, and Action card copy weights.

---

## 2. Current Project Status & Roadmap

```text
/lamboozled-web
├── AGENTS.md                         ✅ Master Technical Design Document
├── index.html                        ✅ 87-card visual deck blueprint
├── style.css                         ✅ Card & grid styles
├── /svg                              ✅ All 8 vector icons (action + 7 Context suits)
└── /docs
    ├── rules.txt                     ✅ Canonical physical game rules
    ├── pedagogy-constraints.md       ✅ Research-backed UX & gameplay guardrails
    ├── card-taxonomy.md              ✅ Complete 101-card & feature tag registry
    ├── action-cards-spec.md          ⏭️ NEXT: State mutations & counter logic
    ├── state-machine.md              ⏳ PLANNED: Turn phases, debate loop & deck resets
    └── /chats
        ├── 01-tdd-and-pedagogy-setup.md
        └── 02-pedagogy-and-card-taxonomy.md (This file)
```

---

## 3. Next Immediate Step
* **Target File:** `docs/action-cards-spec.md`
* **Scope:** Define the deterministic state mutations, target selection UI prompts, reactive counter windows (`ACT-Mr` *Mirror!* vs. `ACT-Sd` *Shutdown!*), and edge-case rules (e.g., empty draw/discard piles, *Extra Research!* expanding Context slots from 4 to 5, *Reset!* / *Hacked!* hand updates) for all 12 Action cards before tackling `docs/state-machine.md`.