# card-taxonomy.md — Master Card & Feature Tag Registry

**Document Purpose:** Canonical data specification for all **101 cards** in *LAMBOOZLED!*, derived from the master `card_annotations.csv` dataset and reconciled with `index.html`. AI coding agents and developers must use this registry when building `js/data/cards.json`, `js/engine/validator.js`, and `js/engine/state.js`.

## 1. Core Schema Conventions

### 1.1 Boolean Veracity Mapping (`stance`)

To prevent string-casing bugs and align directly with the master spreadsheet (`TRUE` / `FALSE`) and `index.html` (`data-stance="true"` / `data-stance="false"`), all Evidence cards store `stance` as a **JavaScript Boolean**:

* **`true`** $\rightarrow$ **`REAL`** (Supports the argument that the news story is authentic/legitimate)

* **`false`** $\rightarrow$ **`FAKE`** (Supports the argument that the news story is fabricated/misleading)

* **`null`** (Used for `News`, `Context`, and `Action` cards, which have no inherent veracity stance)

### 1.2 Deck Composition & Probability Weighting (101 Total Cards)

1. **Shared Table Decks (23 Cards):**

   * **News Deck:** `15` unique cards (`class: "News"`). One dealt face-up per round.

   * **Context Deck:** `8` unique cards (`class: "Context"`). Four dealt face-up per round.

2. **Player Draw Deck (78 Cards):**

   * **Evidence Cards:** `56` unique cards (`class: "Evidence"`):

     * **Type 1 (`17` cards, `points: 1`, `suit: null`):** Evaluates observable surface attributes on the active **News Card**.

     * **Type 2 (`22` cards, `points: 2`, `suit: <string>`):** Evaluates source-level **Context Cards**.

     * **Type 3 (`17` cards, `points: 3`, `suit: <string>`):** Evaluates story-level **Context Cards**.

   * **Action Cards:** `12` unique card templates (`class: "Action"`) instantiated with explicit `"count"` multipliers (`1`, `2`, or `3`) to produce **`22` physical deck copies**—preserving the original draw probability weights designed by Literat & Chang.

### 1.3 Card ID Nomenclature & Casing Semantics

Card IDs encode structural relationships directly through segment casing so developers and debugging logs can identify a card's role at a glance:

* **`CTX-<SUIT>` (`ALL CAPS`):** Master Context suit anchors (e.g., `CTX-AD`, `CTX-UP`). Uppercase denotes a primary suit category that Type 2/3 Evidence cards must match.
* **`EVI-<SUIT>-<slug>` (`ALL CAPS` suit + `lowercase` card slug):** Type 2 & 3 Contextual Evidence cards (e.g., `EVI-AD-fk`, `EVI-UP-twt`). The uppercase middle segment binds the card to its parent `CTX-<SUIT>`, while the lowercase suffix identifies the specific evidence variant.
* **`EVI-<slug>` (`lowercase` card slug, no middle segment):** Type 1 News-level Evidence cards (e.g., `EVI-byl`, `EVI-dmnn`). Absence of a middle suit code signals a universal 1-point News Card check. *(Legacy exception: `EVI-ALCP` retains uppercase to mirror its "ALL CAPS" observation).*
* **`NWS-<outlet>` (`lowercase` outlet abbreviation):** Standalone News cards (e.g., `NWS-alspt`, `NWS-grmdp`), where the lowercase suffix abbreviates the `newssite` masthead.
* **`ACT-<Code>[-<copy>]` (`TitleCase` code + optional copy index):** Action cards (e.g., `ACT-Br`, `ACT-D2`), using TitleCase to distinguish event/disruption mechanics from static suits, with optional `-1`, `-2`, `-3` copy suffixes in physical deck manifests.

## 2. Suit & Context Card Registry (8 Suits)

A Type 2 (`+2` pt) or Type 3 (`+3` pt) Evidence Card is structurally eligible to be played **only if its `suit` matches one of the currently face-up Context Cards** on the table (4 by default; 5 if *Extra Research!* is active).

| Context ID | Canonical `suit` | Context Title (`cntxt`) | Point Tier | Knowledge Layer | SVG Asset | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| `CTX-AD` | `angel_devil` | Source's Reputation Profile | `+2` | Procedural (Source) | `svg/angel-devil.svg` | 
| `CTX-HW` | `highwire` | Source's Previous Posts | `+2` | Procedural (Source) | `svg/highwire.svg` | 
| `CTX-MS` | `mouse` | Source's Full Website | `+2` | Procedural (Source) | `svg/website.svg` | 
| `CTX-UP` | `up_down` | Source's Social Media Profile | `+2` | Procedural (Source) | `svg/up-down.svg` | 
| `CTX-HD` | `herd` | Other News Sources | `+3` | Procedural (Story) | `svg/other-news.svg` | 
| `CTX-MR` | `mirror` | Reverse Image Search | `+3` | Procedural (Story) | `svg/mirror.svg` | 
| `CTX-PR` | `prof` | Expert Opinion | `+3` | Procedural (Story) | `svg/expert.svg` | 
| `CTX-SR` | `search` | Evidence Trail | `+3` | Procedural (Story) | `svg/evidence.svg` | 

## 3. Type 1 Evidence Registry: News Feature Tags (17 Cards, `points: 1`)

Type 1 Evidence Cards inspect directly observable features on the active **News Card**. Each News Card object in `cards.json` declares a `features: []` array of deterministic tags from this table.

| Evidence ID | `stance` (UI Label) | `requiredFeature` Tag | Observation Text (`observation`) | 
| ----- | ----- | ----- | ----- | 
| `EVI-ALCP` | `false` (`FAKE`) | `has_all_caps` | The title includes ALL CAPS | 
| `EVI-byl` | `true` (`REAL`) | `has_byline` | This story includes a byline. | 
| `EVI-byln` | `false` (`FAKE`) | `missing_byline` | This story is missing a byline. | 
| `EVI-dmn` | `true` (`REAL`) | `domain_legit` | The domain doesn't look suspicious. | 
| `EVI-dmnn` | `false` (`FAKE`) | `domain_suspicious` | The domain looks suspicious. | 
| `EVI-drmt` | `false` (`FAKE`) | `dramatic_punctuation` | The title uses dramatic punctuation!! | 
| `EVI-grm` | `true` (`REAL`) | `grammar_clean` | I'm not finding any grammar mistakes. | 
| `EVI-grmn` | `false` (`FAKE`) | `grammar_errors` | There are grammar mistakes in this headline. | 
| `EVI-outr` | `false` (`FAKE`) | `tone_outrage` | This story is clearly meant to make you feel outraged. | 
| `EVI-snst` | `false` (`FAKE`) | `tone_sensational` | The title sounds really sensational. | 
| `EVI-ttft` | `true` (`REAL`) | `title_matter_of_fact` | The title is straightforward and matter-of-fact. | 
| `EVI-ttnt` | `true` (`REAL`) | `title_no_tricks` | The title doesn't include any tricks to grab your attention. | 
| `EVI-typ` | `false` (`FAKE`) | `has_typo` | There's a typo in this headline. | 
| `EVI-typs` | `true` (`REAL`) | `no_typos` | I'm not finding any typos. | 
| `EVI-unbs` | `true` (`REAL`) | `tone_unbiased` | This story doesn't seem like it's trying to make you feel a certain way. | 
| `EVI-url` | `true` (`REAL`) | `url_legit` | The URL seems legit. | 
| `EVI-wrd` | `false` (`FAKE`) | `url_weird_ending` | The URL has a weird ending. | 

### 3.1 Master 15-Card News Feature Matrix

| News ID | Outlet & URL | `stance: false` (`FAKE`) Features | `stance: true` (`REAL`) Features | 
| ----- | ----- | ----- | ----- | 
| `NWS-alspt` | `ALLSPORTS` (`http://allsports.wordpress.com`) | `has_all_caps`, `domain_suspicious`, `url_weird_ending`, `tone_sensational` | `has_byline`, `grammar_clean`, `no_typos` | 
| `NWS-brntk` | `BARNTECHNEWS` (`http://barntechnews.com`) | *(Uses Type 2/3 Context cards for `false` arguments)* | `has_byline`, `domain_legit`, `url_legit`, `grammar_clean`, `no_typos`, `title_matter_of_fact`, `title_no_tricks`, `tone_unbiased` | 
| `NWS-celeb` | `CELEBWATCHER` (`http://celebwatcher.blogspot.com`) | `domain_suspicious`, `url_weird_ending`, `grammar_errors` | `has_byline`, `no_typos`, `tone_unbiased` | 
| `NWS-dlyss` | `DAILY SHEEP SPORTS` (`www.dailysheepports.net`) | `has_all_caps`, `dramatic_punctuation`, `tone_sensational`, `has_typo`, `grammar_errors` | `has_byline`, `url_legit` | 
| `NWS-ewe` | `EWE MAGAZINE` (`http://ewemagazine.com`) | *(Uses Type 2/3 Context cards for `false` arguments)* | `has_byline`, `domain_legit`, `url_legit`, `grammar_clean`, `no_typos`, `title_matter_of_fact`, `title_no_tricks`, `tone_unbiased` | 
| `NWS-gm` | `THE GM MIRROR` (`www.gmmirror.com`) | `missing_byline`, `has_all_caps`, `dramatic_punctuation`, `tone_outrage`, `tone_sensational`, `has_typo`, `grammar_errors` | `domain_legit`, `url_legit` | 
| `NWS-grmdw` | `GREEN MEADOWS INQUIRER` (`http://greenmeadowsinquirer.com`) | `missing_byline` | `domain_legit`, `url_legit`, `grammar_clean`, `no_typos`, `title_matter_of_fact`, `title_no_tricks`, `tone_unbiased` | 
| `NWS-pstfb` | `PASTURE FOOTBALL NEWS` (`http://pfnews.com`) | *(Uses Type 2/3 Context cards for `false` arguments)* | `has_byline`, `domain_legit`, `url_legit`, `grammar_clean`, `no_typos`, `title_matter_of_fact`, `title_no_tricks`, `tone_unbiased` | 
| `NWS-rams` | `RAMS FEVER` (`http://ramsfever.co`) | `domain_suspicious`, `url_weird_ending`, `tone_sensational` | `has_byline`, `grammar_clean`, `no_typos`, `title_matter_of_fact` | 
| `NWS-shen1` | `SHEEP ENTERTAINMENT` (`http://sheepentertainment.com.co`) | `missing_byline`, `domain_suspicious`, `url_weird_ending`, `dramatic_punctuation`, `tone_sensational`, `grammar_errors` | `no_typos` | 
| `NWS-shent` | `SHEEP ENTERTAINMENT` (`http://sheepentertainment.com`) | `has_typo` | `has_byline`, `domain_legit`, `url_legit`, `grammar_clean`, `title_matter_of_fact`, `title_no_tricks`, `tone_unbiased` | 
| `NWS-shmus` | `SHEEP MUSIC NEWS` (`http://sheepmusicnews.com`) | `missing_byline`, `dramatic_punctuation`, `tone_sensational`, `has_typo` | `domain_legit`, `url_legit`, `grammar_clean` | 
| `NWS-shtek` | `SHEEP TECH NEWS` (`http://sheeptechnews.com.co`) | `domain_suspicious`, `url_weird_ending`, `dramatic_punctuation`, `tone_outrage`, `tone_sensational`, `grammar_errors` | `has_byline`, `no_typos` | 
| `NWS-whwkl` | `SHEEP WEEKLY` (`http://sheepweekly.com`) | `tone_outrage`, `tone_sensational` | `has_byline`, `domain_legit`, `url_legit`, `grammar_clean`, `no_typos` | 
| `NWS-grmdp` | `THE GREEN MEADOWS POST` (`http://greenmeadowspost.com`) | *(Uses Type 2/3 Context cards for `false` arguments)* | `has_byline`, `domain_legit`, `url_legit`, `grammar_clean`, `no_typos`, `title_matter_of_fact`, `title_no_tricks`, `tone_unbiased` | 

## 4. Type 2 & Type 3 Evidence Registry (39 Cards, `points: 2 | 3`)

### Suit: `angel_devil` (`points: 2`, 6 cards)

| ID | `stance` | Evidence Claim (`evdnce`) | 
| ----- | ----- | ----- | 
| `EVI-AD-fk` | `false` | This source has been known to publish fake news in the past. | 
| `EVI-AD-fkn` | `true` | This source is not known to publish fake news stories. | 
| `EVI-AD-fkns` | `false` | This source appears on a list of fake news sites. | 
| `EVI-AD-sspn` | `true` | This source has not been marked as suspicious. | 
| `EVI-AD-str` | `false` | this is a satirical new site. | 
| `EVI-AD-strn` | `true` | this source is not a satirical new site. | 

### Suit: `highwire` (`points: 2`, 4 cards)

| ID | `stance` | Evidence Claim (`evdnce`) | 
| ----- | ----- | ----- | 
| `EVI-HW-attk` | `false` | This source is always attacking the same sheep. | 
| `EVI-HW-dvrs` | `true` | This source posts diverse content and doesn't seem to be siding with anyone. | 
| `EVI-HW-smlr` | `false` | Everything this source posts is very similar. | 
| `EVI-HW-vrty` | `true` | This source shares news from a variety of perspectives. | 

### Suit: `mouse` (`points: 2`, 6 cards)

| ID | `stance` | Evidence Claim (`evdnce`) | 
| ----- | ----- | ----- | 
| `EVI-MS-abt` | `false` | There's not much info on this source's "About" page. | 
| `EVI-MS-cnt` | `true` | This source's website includes a "Contact" page with ways to get in touch. | 
| `EVI-MS-cntn` | `false` | The website for this source is missing a "Contact" page. | 
| `EVI-MS-pro` | `true` | Their website looks polished and professional. | 
| `EVI-MS-sktc` | `false` | Their website feels sketchy. | 
| `EVI-MS-wlwtn` | `true` | This resource's "about" page is informative and well written. | 

### Suit: `up_down` (`points: 2`, 6 cards)

| ID | `stance` | Evidence Claim (`evdnce`) | 
| ----- | ----- | ----- | 
| `EVI-UP-fb` | `true` | This source has a verified badge on Facebook. | 
| `EVI-UP-fbn` | `false` | This source does NOT have a verified badge on Facebook. | 
| `EVI-UP-inst` | `true` | This source has a verified badge on Instagram. | 
| `EVI-UP-instn` | `false` | This source does NOT have a verified badge on Instagram. | 
| `EVI-UP-twt` | `true` | This source has a verified badge on Twitter. | 
| `EVI-UP-twtn` | `false` | This source does NOT have a verified badge on Twitter. | 

### Suit: `herd` (`points: 3`, 4 cards)

| ID | `stance` | Evidence Claim (`evdnce`) | 
| ----- | ----- | ----- | 
| `EVI-HD-nbdy` | `false` | Nobody else has written about this. | 
| `EVI-HD-fkot` | `false` | This story appears on other fake news sites, but nowhere else. | 
| `EVI-HD-mnst` | `true` | Several mainstream sources have written about this story too. | 
| `EVI-HD-othr` | `true` | This story has been reported by other trustworthy news outlets. | 

### Suit: `mirror` (`points: 3`, 4 cards)

| ID | `stance` | Evidence Claim (`evdnce`) | 
| ----- | ----- | ----- | 
| `EVI-MR-octxn` | `true` | A Google reverse image search found the image in this story was NOT taken out of context. | 
| `EVI-MR-real` | `true` | A Google reverse image search found the image in this story is real. | 
| `EVI-MR-octx` | `false` | A Google reverse image search found the image in this story was taken out of context. | 
| `EVI-MR-mnpl` | `false` | A Google reverse image search found the image in this story was manipulated. | 

### Suit: `prof` (`points: 3`, 4 cards)

| ID | `stance` | Evidence Claim (`evdnce`) | 
| ----- | ----- | ----- | 
| `EVI-PR-chk` | `true` | A fact-checking website says this story is real. | 
| `EVI-PR-chkn` | `false` | A fact-checking website says this story is fake. | 
| `EVI-PR-lbr` | `true` | The school librarian said this story is real. | 
| `EVI-PR-lbrn` | `false` | The school librarian said this story is fake. | 

### Suit: `search` (`points: 3`, 5 cards)

| ID | `stance` | Evidence Claim (`evdnce`) | 
| ----- | ----- | ----- | 
| `EVI-SR-cnfn` | `false` | The quotes mentioned in the story cannot be confirmed. | 
| `EVI-SR-evid` | `true` | The evidence mentioned in the article confirms this story. | 
| `EVI-SR-lnk` | `true` | The links included in this story lead to supporting evidence. | 
| `EVI-SR-lnkn` | `false` | There are no links or supporting evidence included in this story. | 
| `EVI-SR-trsn` | `false` | The quotes mentioned in the story cannot be confirmed. | 

## 5. Action Card Registry (12 Unique / 22 Deck Copies)

When building the player draw deck in `js/engine/state.js`, each template is expanded by its `count` field (`ACT-D2#1`, `ACT-D2#2`, `ACT-D2#3`, etc.) so the 78-card draw pile contains **56 Evidence cards (71.8%)** and **22 Action cards (28.2%)**.

| Base ID | `count` | Title (`balloon`) | Category | Direction Text (`direction`) | 
| ----- | ----- | ----- | ----- | ----- | 
| `ACT-Br` | `1` | Breaking News! | Table Modifier | Discard the current News Card and draw a new one, keeping the same Context Cards. | 
| `ACT-Ch` | `1` | Changing Evidence! | Table Modifier | The evidence for this news story has changed. Swap one of the Context Cards for a new one, while keeping the same News Card. | 
| `ACT-Ex` | `1` | Extra Research! | Table Modifier | Flip over another Context Card. This information is now available to use. | 
| `ACT-D2` | `3` | Draw 2! | Self / Hand | Draw two cards from the Evidence/Action Deck. | 
| `ACT-Rs` | `2` | Reset! | Self / Hand | Discard your entire hand and draw 5 new cards. | 
| `ACT-Hk` | `2` | Hacked! | Targeted | Select a player and trade hands with them. | 
| `ACT-Pk` | `2` | Take Your Pick! | Targeted | Select a player and look at their hand. Choose 1 card to take from them. | 
| `ACT-Rv` | `2` | Reveal! | Targeted | Select a player who must reveal their hand to everyone. | 
| `ACT-St` | `2` | Steal! | Targeted | Select a player and take 1 card from their hand, without looking at what they have. | 
| `ACT-Sk` | `2` | Skip! | Turn Order | The next player has to skip their turn. | 
| `ACT-Mr` | `2` | Mirror! | Reactive Counter | If someone plays an Action Card against you, immediately play this card to turn the effect around on them. | 
| `ACT-Sd` | `2` | Shutdown! | Reactive Counter | Play this card immediately in response to another player's Action Card to cancel its effects. | 