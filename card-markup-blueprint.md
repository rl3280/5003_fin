# HTML Card Markup Blueprint

This blueprint defines the semantic HTML5 card structure and `data-*` attribute mappings for the four card classes in *LAMBOOZLED!*. 

Metadata fields used by the **Relational Validation Engine** are stored as `data-*` attributes on the parent `<article>`, while user-facing text fields populate child nodes.

---

## 1. Evidence Card Blueprint
* **Allowed fields:** `suit`, `stance`, `points`, `evdnce`, `advice`, `observation`, `detail2`

```html
<article class="card card-evidence"
         data-card-id="EVI-ALCP"
         data-card-class="Evidence"
         data-suit="search"
         data-stance="FALSE"
         data-points="1"
         data-evdnce="ALL-CAPS">
  
  <header class="card-header">
    <span class="badge points">+1</span>
    <span class="badge stance stance-false">FAKE</span>
  </header>

  <div class="card-body">
    <p class="observation">The title includes ALL CAPS.</p>
    <p class="detail2">Title formatting clue</p>
  </div>

  <footer class="card-footer">
    <p class="advice">Fake news titles often rely on ALL CAPS to grab your attention.</p>
  </footer>

</article>
```

---

## 2. Context Card Blueprint
* **Allowed fields:** `suit`, `cntxt`, `detail1`

```html
<article class="card card-context"
         data-card-id="CTX-PR"
         data-card-class="Context"
         data-suit="prof">
  
  <header class="card-header">
    <h3 class="context-type">Expert Opinion</h3>
  </header>

  <div class="card-body">
    <p class="detail1">Check if independent experts or fact-checkers verify this source.</p>
  </div>

</article>
```

---

## 3. News Card Blueprint
* **Allowed fields:** `newssite`, `url`, `title`, `author`

```html
<article class="card card-news"
         data-card-id="NWS-alspt"
         data-card-class="News">
  
  <header class="card-header">
    <span class="news-site">All Sports News</span>
    <span class="news-url">allsports.wordpress.com</span>
  </header>

  <div class="card-body">
    <h2 class="news-title">SHEEP WINS GOLD IN ALL-ANIMAL MARATHON!</h2>
    <p class="news-author">By B.B. Blacksheep</p>
  </div>

</article>
```

---

## 4. Action Card Blueprint
* **Allowed fields:** `balloon`, `direction`

```html
<article class="card card-action"
         data-card-id="ACT-Sd"
         data-card-class="Action"
         data-direction="swap-hand-opponent">
  
  <header class="card-header">
    <span class="badge action-badge">ACTION</span>
  </header>

  <div class="card-body">
    <p class="balloon">Swap your entire hand of cards with any chosen opponent!</p>
  </div>

</article>
```

---

## Data Attribute vs. UI Node Summary Table

| Card Class | `data-*` Attributes (Validation Engine Metadata) | Visible HTML Slots (UI Text) |
| :--- | :--- | :--- |
| **Evidence** | `data-suit`, `data-stance`, `data-points`, `data-evdnce` | `.points`, `.stance`, `.observation`, `.detail2`, `.advice` |
| **Context** | `data-suit` | `.context-type` (`cntxt`), `.detail1` |
| **News** | *(Identifier only)* | `.news-site`, `.news-url`, `.news-title`, `.news-author` |
| **Action** | `data-direction` | `.balloon` |
