/5003_fin
├── index.html              # Semantic layout & <template> definitions
├── /css
│   ├── layout.css          # CSS Grid table & Flexbox hand positioning
│   └── cards.css           # Card aspect ratios, stance themes, & transitions
├── /js
│   ├── data/
│   │   └── cards.json      # Master database of News, Context, Evidence, Action cards
│   ├── engine/
│   │   ├── state.js        # GameState store & deck shuffling (Fisher-Yates)
│   │   ├── validator.js    # Stance & feature-matching logic
│   │   └── actions.js      # Action card handlers (Steal, Trade Hands, Draw)
│   └── ui/
│       ├── renderer.js     # Template cloning & DOM diff updates
│       └── events.js       # Delegated click/keyboard listeners
