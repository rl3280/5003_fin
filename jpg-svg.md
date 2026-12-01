# Procedure: JPG to SVG Card Asset Extraction

## 1. Overview & Goal
This document defines the step-by-step technical procedure for extracting raster graphics from original card images (`act-shutdown.jpg`, `ctx-expert.jpg`, `herd.jpeg`, `angel_devil.jpeg`, `hacked.jpeg`) and converting them into clean, web-optimized `.svg` vector files using **Adobe Photoshop** and **Adobe Illustrator**.

These SVG assets integrate directly into the **`<article>` / `<div class="card-media">`** blueprint for *LAMBOOZLED!*.

---

## 2. Target Asset Inventory & Naming Conventions

| Card Type / Class | Source File | Extracted Graphic | SVG Target Filename | HTML Integration Slot |
| :--- | :--- | :--- | :--- | :--- |
| **Action** | `act-shutdown.jpg` / `hacked.jpeg` | Comic Starburst Burst Graphic | `/svg/starburst.svg` | `<div class="card-media action-burst">` |
| **Context / Evidence (`prof`)** | `ctx-expert.jpg` / `ev-librarian.jpg` | Academic/Librarian Sheep with Whiteboard | `/svg/suit-prof.svg` | `<div class="card-media"><img src="svg/suit-prof.svg">` |
| **Context / Evidence (`herd`)** | `herd.jpeg` | Herd / Multiple Sheep Graphic | `/svg/suit-herd.svg` | `<div class="card-media"><img src="svg/suit-herd.svg">` |
| **Context / Evidence (`mirror`)** | `angel_devil.jpeg` | Angel vs. Devil Reputation Sheep | `/svg/suit-mirror.svg` | `<div class="card-media"><img src="svg/suit-mirror.svg">` |
| **Context / Evidence (`highwire`)**| Context / Evidence Cards | Highwire / Social Media Posts Graphic | `/svg/suit-highwire.svg` | `<div class="card-media"><img src="svg/suit-highwire.svg">` |

---

## 3. Step-by-Step Extraction Procedure

### Phase 1: Adobe Photoshop (Raster Isolation & Contrast Optimization)

1. **Open Source Card `.jpg`**:
   * Load the source image (e.g., `act-shutdown.jpg`, `ctx-expert.jpg`, `angel_devil.jpeg`, `herd.jpeg`).
   * Duplicate the layer (`Ctrl+J` / `Cmd+J`).

2. **Isolate Target Subject**:
   * **For Character & Suit Art (`prof`, `herd`, `mirror`):**
     * Select the **Object Selection Tool (`W`)** or click **Select Subject**.
     * Refine the selection with **Quick Selection (`W`)** or **Lasso (`L`)** to ensure character accessories (whiteboard, halo, pitchfork) are included while excluding card borders, badges (`+3`, `REAL`, `FAKE`), and card text.
   * **For Action Card Starbursts (`starburst`):**
     * Go to **`Select > Color Range`** and sample the black outline of the starburst bubble. Adjust **Fuzziness** (`60–80`) until outline spikes are isolated.

3. **Erase Embedded Card Text**:
   * Select the **Brush Tool (`B`)** set to white (or Eraser).
   * Paint out internal text inside the starburst ("SHUTDOWN!", "HACKED!") or title bars. Removing text in Photoshop prevents Illustrator from generating messy vector glyph paths during trace.

4. **High-Contrast Line Art Adjustment**:
   * Apply a **Levels Adjustment Layer** (`Ctrl+L` / `Cmd+L`).
   * Move the **Black Input Slider** right to darken stroke lines and the **White Input Slider** left to convert paper textures/background grays into pure white.

5. **Copy Cutout**:
   * Press `Ctrl+C` / `Cmd+C` (or `Ctrl+Shift+C` to Copy Merged) to copy the isolated artwork to the clipboard.

---

### Phase 2: Adobe Illustrator (Vectorization & Image Trace)

1. **Paste into Fresh RGB Document**:
   * Open Illustrator, create a new document (`File > New`, RGB mode), and paste (`Ctrl+V`).

2. **Configure Image Trace (`Window > Image Trace`)**:
   * **Line Art & Starbursts (`starburst.svg`, `suit-prof.svg`):**
     * **Preset:** *Black and White Logo* or *Sketched Art*.
   * **Multi-Color Character Art (`suit-mirror.svg`, `suit-herd.svg`):**
     * **Preset:** *16 Colors* or *Clipart*.

3. **Crucial Advanced Trace Settings**:
   * **Check `Ignore White`**: Forces Illustrator to omit white background pixels, preventing solid white bounding boxes inside the SVG vector nodes.
   * **Threshold:** Set to `130–180` to preserve fine line details (whisker lines, small spikes).
   * **Paths:** Increase to `85%–90%` for tight fidelity to original hand-drawn curves.

4. **Expand & Clean Vector Paths**:
   * Click **Expand** on the top Control Bar (or `Object > Image Trace > Expand`).
   * Ungroup the paths (`Ctrl+Shift+G` / `Cmd+Shift+G`).
   * Use the **Direct Selection Tool (`A`)** to select and delete any stray noise artifacts or border lines.

---

### Phase 3: Web-Optimized SVG Export

1. **Crop Artboard Tight to Artwork**:
   * Select all vector paths of the asset.
   * Go to **`Object > Artboards > Fit to Selected Art`**. This removes extra padding so CSS aspect-ratio and grid alignment work accurately.

2. **Export SVG (`File > Export > Export for Screens` or `File > Export As...`)**:
   * **Format:** `SVG`
   * **Styling:** `Inline CSS` or `Presentation Attributes`
   * **Decimal Precision:** `2` (strips unnecessary file bloat while maintaining curve smoothness)
   * **Minify:** Checked
   * **Responsive:** Checked (removes hardcoded `width`/`height` pixel limits so CSS controls responsive scaling).

3. **Save Asset to Local Directory**:
   * Save output directly into the project `/svg/` subfolder using the exact filenames listed in Section 2.

---

## 4. HTML Semantic Integration Reference

Once extracted, embed the SVGs inside the card `<article>` nodes:

```html
<!-- Example: Evidence Card using extracted suit-prof.svg -->
<article class="card card-evidence" data-card-id="EVI-PR-lbr" data-card-class="Evidence" data-suit="prof">
  <div class="card-badges">
    <div class="badge badge-stance stance-real">REAL</div>
    <div class="badge badge-points">+3</div>
  </div>
  
  <div class="card-media">
    <img src="svg/suit-prof.svg" alt="Librarian sheep suit illustration" class="card-illustration">
  </div>

  <div class="card-body">
    <p class="evdnce">The school librarian said this story is real.</p>
  </div>

  <footer class="card-footer">
    <p class="advice">Asking an expert is one of the best ways to determine if a story is real or fake.</p>
  </footer>
</article>
```
