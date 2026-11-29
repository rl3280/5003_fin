# HTML Card Markup Blueprint (Updated 11-29)

This reference document defines the 1:1 semantic HTML structure and `data-*` attribute mappings for all card types in *LAMBOOZLED!*, updated according to the latest `card_annotations` dataset constraints.

---

## Class Attribute Constraints

* **Action Cards:** `balloon`, `direction`
* **Context Cards:** `cntxt`, `detail1`
* **Evidence Cards:** `observation`, `detail2`, `evdnce`, `advice`
* **News Cards:** `newssite`, `url`, `title`, `author`

---

## 1. Action Card Blueprint (`ACT-Sd`)
* **Fields Used:** `balloon`, `direction`
* **Relational Validation Metadata:** `data-direction`

```html
<article class="card card-action"
         data-card-id="ACT-Sd"
         data-card-class="Action"
         data-direction="Play this card immediately in response to another player's Action Card to cancel its effects.">
  <div class="card-body">
    <h2 class="balloon">Shutdown!</h2>
    <p class="direction">Play this immediately in response to another player's Action Card to cancel its effects.</p>
  </div>
</article>
```

---

## 2. Context Card Blueprint (`CTX-PR`)
* **Fields Used:** `cntxt`, `detail1`
* **Relational Validation Metadata:** `data-suit="prof"`

```html
<article class="card card-context"
         data-card-id="CTX-PR"
         data-card-class="Context"
         data-suit="prof">
  <header class="card-header">
    <span class="context-label">Information available this round:</span>
    <h2 class="cntxt">Expert Opinion</h2>
  </header>
  <div class="card-body">
    <p class="detail1">Ask an expert! Talking to experts or using fact-checking websites can help you determine if the news is real or fake.</p>
  </div>
</article>
```

---

## 3. News Card Blueprint (`NWS-alspt`)
* **Fields Used:** `newssite`, `url`, `title`, `author`
* **Relational Validation Metadata:** `data-card-id`, `data-card-class`

```html
<article class="card card-news"
         data-card-id="NWS-alspt"
         data-card-class="News">
  <header class="card-header">
    <span class="newssite">ALLSPORTS</span>
    <span class="url">http://allsports.wordpress.com</span>
  </header>
  <div class="card-body">
    <h2 class="title">Wimbleton? More like Wimble-DON'T: The shocking truth behind Green Meadows' star player</h2>
    <p class="author">by A. Yearling</p>
  </div>
</article>
```

---

## 4. Evidence Card Type A Blueprint (`EVI-ALCP` - Internal Clue)
* **Fields Used:** `observation`, `detail2` (`suit` is `NULL`)
* **Relational Validation Metadata:** Validates directly against Central News Card

```html
<article class="card card-evidence"
         data-card-id="EVI-ALCP"
         data-card-class="Evidence">
  <div class="card-body">
    <p class="observation">The title includes ALL CAPS.</p>
    <p class="detail2">Fake news titles often rely on ALL CAPS to grab your attention.</p>
  </div>
</article>
```

---

## 5. Evidence Card Type B Blueprint (`EVI-PR-lbr` - Contextual Clue)
* **Fields Used:** `evdnce`, `advice` (`suit` is populated, e.g., `prof`)
* **Relational Validation Metadata:** `data-suit="prof"` (Requires active Context Card with matching `data-suit`)

```html
<article class="card card-evidence"
         data-card-id="EVI-PR-lbr"
         data-card-class="Evidence"
         data-suit="prof">
  <div class="card-body">
    <p class="evdnce">The school librarian said this story is real.</p>
  </div>
  <footer class="card-footer">
    <p class="advice">Asking an expert is one of the best ways to determine if a story is real or fake.</p>
  </footer>
</article>
```

---

## Summary Mapping Table

| Card Class / Variant | Spreadsheet Fields | `data-*` Validation Attributes | UI HTML Elements |
| :--- | :--- | :--- | :--- |
| **Action** | `balloon`, `direction` | `data-direction` | `.balloon`, `.direction` |
| **Context** | `cntxt`, `detail1` | `data-suit` | `.context-label`, `.cntxt`, `.detail1` |
| **News** | `newssite`, `url`, `title`, `author` | *(Identifier only)* | `.newssite`, `.url`, `.title`, `.author` |
| **Evidence Type A** | `observation`, `detail2` | *(Universal / Central News)* | `.observation`, `.detail2` |
| **Evidence Type B** | `evdnce`, `advice` | `data-suit` | `.evdnce`, `.advice` |
