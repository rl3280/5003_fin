# pedagogy-constraints.md — Research-Backed UX & Gameplay Guardrails

**Document Purpose:** This specification translates the empirical research behind *LAMBOOZLED!* (Literat et al., 2021; Aleven et al., 2010; Gee, 2004; Hobbs, 2010) into non-negotiable software engineering requirements. AI coding agents and developers **must** verify all gameplay, UI, and data schema decisions against these guardrails.

---

## 1. Dual-Knowledge Architecture & Skill Parity

Based on Aleven et al. (2010) and Literat et al. (2021), the game must cultivate both **declarative knowledge** (spotting internal article flaws) and **procedural knowledge** (investigating external source and story ecosystems) without ranking one skill type as inherently superior to another.

* **REQ-1.1 (Separated Inspection Layers):** Each round must render **1 Central News Card** (internal layer: headline, publisher, byline, URL, formatting) alongside **4 Context Cards** (external ecosystem layer: source reputation, social verification, prior posts, reverse image search, external news coverage).
* **REQ-1.2 (Tiered Point & Scope Mapping):** Evidence cards must map deterministically to their target verification layer:
  * **1-Point Evidence (`targetScope: "news"`):** Validates exclusively against directly observable features on the Central News Card (*Declarative Knowledge*).
  * **2-Point Evidence (`targetScope: "context"`):** Validates against Context Cards revealing source identity, bias, motivations, or posting history (*Procedural Knowledge — Source Layer*).
  * **3-Point Evidence (`targetScope: "context"`):** Validates against Context Cards revealing story verification, fact-checks, reverse image searches, or multi-outlet triangulation (*Procedural Knowledge — Story Layer*).
* **REQ-1.3 (Additive "Hands of Evidence"):** Players must be able to drop multi-card sets arguing a single consistent stance (`all REAL` or `all FAKE`) and sum their point values, rewarding players who combine 1-, 2-, and 3-point strategies.
* **REQ-1.4 (No Skill Hierarchies / Trump Rules):** Forbid *Rock-Paper-Scissors*-style mechanics where one media literacy strategy automatically beats or cancels another. All valid evidence contributes additively. (Action cards disrupt turn economy/hands, not evidence validity).

---

## 2. Game-Based Learning Principles (Gee, 2004)

* **REQ-2.1 (Sandbox & Fish Tank):** All default game content must remain strictly within the fictional sheep town of **Green Meadows** ("sheep news"). Never inject real-world political headlines or partisan actors into core rounds, preserving psychological distance and low-stakes experimentation.
* **REQ-2.2 (Systems Thinking):** Never display a News Card in isolation during active play. It must always appear within the 4-Context-Card ecosystem so players cross-reference article features against broader source and story evidence.
* **REQ-2.3 (Skills as Strategies):** Winning a round must rely on assembling applicable Evidence hands tailored to the active table state, compelling opponents to submit their strongest competing hands during a Showdown.
* **REQ-2.4 (Cycles of Expertise):** Structure gameplay as rapid, self-contained rounds. At round end, cleanly reset the table with 1 new News Card and 4 new Context Cards so students build fluency through high-repetition cycles.

---

## 3. Social Discourse & Media Literacy Tenets (Hobbs, 2010)

* **REQ-3.1 (Read-Aloud & Argument Visibility):** Cards must render both the investigative claim (`observation`) and media literacy rationale (`advice`) with high legibility. When a player drops evidence, the UI must clearly display all submitted cards to the entire group to support reading arguments aloud.
* **REQ-3.2 (Challenge, Debate & Voting State Machine):** Include an explicit `DEBATE` phase after evidence submission (and on ties). Any player must be able to challenge the applicability of an opponent's Evidence card, pausing automatic point tallying to allow peer discussion and group voting.
* **REQ-3.3 (Contextual Veracity — No Pre-Set "Truth"):** Never hardcode a News Card as objectively `REAL` or `FAKE`. Veracity is determined dynamically each round based on the active Context Cards and the strongest valid argument presented by players.

---

## 4. Resolving Key Design Tensions

* **REQ-4.1 (Abstraction vs. Youth Relevance):** Keep the core deck timeless and depoliticized (no ephemeral memes, celebrity gossip, or current politics). Bridge real-world transfer via an optional **Post-Game Card Creator** mode where students author their own real/fake News Cards around personal interests (e.g., sports, gaming).
* **REQ-4.2 (Youth Fun vs. Educator Rigor):** Keep the active turn loop fast, playful, and non-didactic—never interrupt turns with instructional lectures. House curricular standards alignment, lesson plans, and post-game reflection/debriefing prompts in an external **Educator / Facilitator Drawer** outside core gameplay.
* **REQ-4.3 (Simplicity vs. Depth):** Limit active turn choices to three clear actions (`Draw`, `Play Action`, or `Drop Evidence`) for fast onboarding across grades 5–12, achieving deep learning through multi-round variety.

---

## 5. Classroom Implementation & Accessibility

* **REQ-5.1 (Flexible Session Duration):** Support open-ended round counts so educators can cleanly end sessions at any point (fitting 45-minute single periods or 90-minute double blocks).
* **REQ-5.2 (Scalable Player Counts):** Support **2–6 individual players or teams/pairs**, scaling up to **12 participants** per session.
* **REQ-5.3 (Low-Resource Hardware & Diverse Learners):** Ensure zero-dependency, lightweight performance on older classroom Chromebooks/tablets, with high-contrast typography, ARIA screen-reader support, and accessible onboarding for Multilingual/ELL and special education students.

---

## 6. Explicitly Forbidden Anti-Patterns (Code Review Checklist)

AI coding agents **must reject or refactor** any implementation that introduces the following anti-patterns:

| Anti-Pattern | Why It Violates Pedagogy | Required Alternative |
| :--- | :--- | :--- |
| **Hardcoding `isReal: true/false` on News Cards** | Destroys contextual judgment; teaches students to guess "the right answer" instead of arguing from evidence. | Evaluate veracity strictly via `requiredFeature` matches against active News + Context cards. |
| **Auto-highlighting valid Evidence cards in hand** | Bypasses close reading, critical appraisal, and active deployment of declarative/procedural knowledge. | Require players to read cards and manually select combinations; validate only upon Drop or Challenge. |
| **Silent, auto-adjudicated Showdowns with no Debate** | Eliminates peer discourse, shared reasoning, and collaborative media literacy practice (Hobbs, 2010). | Provide an explicit `SHOWDOWN` & `DEBATE` overlay with Challenge/Vote controls before awarding points. |
| **Rock-Paper-Scissors skill trumps** | Falsely implies one media literacy check (e.g., URL check vs. reputation check) always overrides another. | Score all valid evidence additively (1, 2, or 3 pts) regardless of category. |
| **Mid-turn instructional popups or real-world political news** | Breaks game flow ("fun" aesthetic) and introduces partisan classroom conflict. | Keep core deck in Green Meadows; place teacher guides and debrief prompts in a separate modal/view. |