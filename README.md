# SelectX 🫧

> **A 3D liquid-glass text selection companion for Google Chrome (Manifest V3)**  
> Look up definitions, translate instantly across 16+ languages, pronounce text, explore synonyms, and export saved vocabulary to Anki — wrapped in an Apple visionOS-inspired frosted glass aesthetic with a 4-rule spatial physics engine.

---

## ✨ Features at a Glance

* **🫧 Dual Toolbar Modes**: Choose between a horizontal **Pill Expansion** or a circular satellite **Radial Expansion**.
* **📐 4-Rule Spatial Physics Engine**:
  * **Rule 1 (Implosion)**: Distant selections implode smoothly to avoid disorienting screen flyovers.
  * **Rule 2 (Magnetic Glide + Inertial Tilt)**: Nearby selections magnetically glide with directional inertia tilt.
  * **Rule 3 (Detachable Pinned HUD)**: Drag the card anywhere to pin it as a floating window that updates in place with a pulse ring.
  * **Rule 4 (Liquid Height Morphing)**: Seamlessly animates height changes between tabs and definitions without jump-cuts.
* **📖 Smart Dictionary & Lemmatizer**:
  * Free Dictionary integration with phonetics, parts of speech, and definitions.
  * **Morphological Stemming**: Automatically detects and strips inflected suffixes (`-ing`, `-ed`, `-ies`, `-er`, `-est`) to surface base root words.
  * Clickable synonym chips with an interactive breadcrumb history stack.
  * Contextual example sentences with target word auto-highlighting.
* **🌐 Multilingual Translation & Romanization**:
  * Real-time translation powered by Google Translate with parallel query caching.
  * **Non-Latin Script Detection**: Autodetects Devanagari, Bengali, Tamil, Telugu, Arabic, Cyrillic, Japanese, Korean, and Chinese.
  * Romanized phonetic transliteration (e.g., Hindi *kholna*, Japanese Romaji).
  * Native Text-to-Speech (TTS) pronunciation in target language accents.
* **📚 Vocabulary Vault & Anki Export**: Star any lookup to save it locally. Export your full vocabulary collection as an Anki-compatible CSV file with one click.
* **🛡️ CSP & Host-Isolation Proof**: Injected inside an isolated Closed Shadow DOM using `adoptedStyleSheets`, ensuring immunity from restrictive website Content Security Policies (CSP) and zero style bleeding.
* **⚡ Zero Dependencies**: Pure Vanilla JavaScript and procedural SVG vector art. Zero npm packages, zero build steps, instant load time.

---

## 🚀 Installation Guide

SelectX is built for Chromium-based browsers (Google Chrome, Microsoft Edge, Brave, Opera, Vivaldi).

### Step-by-Step Setup:

1. **Download or Clone the Repository**:
   Ensure all extension files reside in a local directory (e.g., `SelectX/`).
2. **Open Extensions Manager**:
   * In Chrome: Navigate to `chrome://extensions/`
   * In Edge: Navigate to `edge://extensions/`
   * In Brave: Navigate to `brave://extensions/`
3. **Enable Developer Mode**:
   Toggle the **Developer mode** switch in the top-right corner.
4. **Load the Extension**:
   * Click the **Load unpacked** button in the top-left corner.
   * Select the `SelectX` folder containing `manifest.json`.
5. **Pin & Enjoy**:
   Click the puzzle piece icon in your browser toolbar and pin **SelectX** for easy access.

---

## 🔄 How It Works: User Workflow

```
 1. Select Text ────────► 2. Context Bubble ────────► 3. Hover Intent ────────► 4. Action Card
 (Mouse or Keyboard)      (Compact 64px glass         (Pill stretches open,      (Define, Translate,
                           anchored to word)           spheres bloom in)          or Pinned HUD)
                                   │
                                   ▼
                            Scroll Webpage
                         (Instantly collapses
                          back to 64px bubble)
```

### 1. Selection & Triggering
* Highlight any text on any webpage.
* By default, SelectX triggers instantly. You can change this in the popup to **Hold Alt** or **Double-Click**.
* A 64px frosted glass bubble appears above or below the selection.

### 2. Hover Intent & Scroll Auto-Collapse
* Moving your cursor over the bubble smoothly expands it into the full toolbar (**Define**, **Translate**, **Search**, **Copy**, **Listen**, **Share**, **Save**).
* **Scroll Guard**: If you scroll the webpage, the pill automatically shrinks back into the compact bubble so your reading view is never obstructed.

### 3. Spatial Physics During Reading
* **Reading through a paragraph**: Selecting an adjacent word glides the open card magnetically to the new word with a subtle tilt (`Rule 2`).
* **Jumping across sections**: Selecting a word far away implodes the card and spawns a fresh bubble (`Rule 1`).
* **Pinning as a HUD**: Drag the top header of the card to detach it anywhere on screen. It transforms into a fixed HUD (`Rule 3`) that remains anchored while you continue selecting words across the page.

### 4. Vocabulary Retention (Anki Workflow)
* Click the **Star (☆)** icon on any definition or translation card.
* Open **SelectX Studio** (`chrome://extensions` → SelectX Options, or click "Open Vault" in the popup).
* Click **⬇ Export Anki / CSV** to download a formatted `selectx-vault.csv` ready to import into Anki as interactive study flashcards.

---

## 🎛️ Customization & Settings

### Extension Popup (`popup.html`)
* **Master Power Toggle**: Temporarily disable/enable SelectX globally.
* **Pause on Domain**: Whitelist/pause SelectX on specific sites (e.g., web apps with custom selection menus).
* **Trigger Mode**: Instant, Hold Alt, or Double-click.
* **Toolbar Style**: Switch between **Pill** and **Radial** on the fly.
* **Target Language & Speed**: Adjust preferred translation destination and voice playback speed.
* **Recent Today**: Quick playback for words looked up during your current session.

### SelectX Studio (`options.html`)
* **Vocabulary Vault**: Browse, review, delete, and export all saved words.
* **Toolbar & Spheres**: Reorder, enable, or disable any of the 7 spheres with live visual previews.
* **Appearance & Spring Motion**:
  * **Animation Spring**: *Snappy* (1.35×), *Liquid* (1.0×), or *Cinematic* (0.7×).
  * **Magnetic Glide Distance**: Customize threshold for when cards glide vs. implode.
  * **Glass Frosting**: Choose between *Crystal*, *Silk*, or *Solid*.
  * **Card Scale**: Adjust default scale from 62% to 135%.

---

## 📁 Project Structure

```
SelectX/
├── manifest.json       # Manifest V3 configuration & permission boundaries
├── background.js      # Service worker: Dictionary + Google Translate pipeline & caching
├── content.js         # Content script: selection listener, physics engine, UI controller
├── styles.js          # Shadow DOM stylesheet injected via adoptedStyleSheets
├── icons.js           # Procedural SVG vector art (3D spheres, lighting caustics, glyphs)
├── shared.js          # Shared constants, default settings, vault & storage helpers
├── popup.html/css/js  # Browser action popup interface
├── options.html/css/js# Full-page SelectX Studio & Vocabulary Vault
├── icons/             # Extension launcher PNG assets (16px, 48px, 128px)
└── README.md          # Project documentation
```

---

## 🔒 Privacy & Permissions

* **No Tracking or Telemetry**: SelectX does not collect, log, or transmit personal data or browsing history.
* **Local Storage Only**: Your settings, recent lookups, and saved Vocabulary Vault entries remain 100% on your local machine using `chrome.storage.local`.
* **Minimal Host Permissions**: Network requests are strictly limited to the Free Dictionary API (`api.dictionaryapi.dev`) and Google Translate (`translate.googleapis.com`) to fulfill user-initiated lookups.

---

## 📄 License

MIT License. Free and open source for personal and commercial use.
