1. Architectural Alignment with Game Design Parameters

To preserve the game's pedagogical mechanics—specifically Systems Thinking (evaluating news within environmental context), Skills as Strategies (matching 1-to-3 point evidence to specific card features), and Cycles of Expertise (rapid multi-round execution)—the codebase must separate Game State from DOM Rendering.

State-Driven UI (Single Source of Truth): Rather than storing card data inside HTML attributes and querying the DOM for game logic, maintain a centralized JavaScript GameState object. The DOM acts strictly as a reactive view layer.

Relational Validation Engine: Because 1-point Evidence Cards reference the central News Card and 2/3-point Evidence Cards reference the four Context Cards, your data schema must link card attributes via deterministic tags (e.g., hasAllCapsTitle, unverifiedSocial) rather than hardcoded string matching.

Rapid Round Reset: To support quick rounds across variable player counts (2–12 players) without memory leaks or sluggish transitions, use DOM node pooling or lightweight <template> cloning rather than rebuilding the entire page between rounds.