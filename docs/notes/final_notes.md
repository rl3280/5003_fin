My initial decision was to chose <article> as a container for each individual card, <div> could be free to format the 4 different classes of card layouts, some having a graphic, some two text boxes, others REAL/FAKE, etc.

I started in Notebook, with the sources listed in the annotated bibliography, to gather some general design considerations.  It came up with

- Systems Thinking
- Skills as Strategies
- Cycles of Expertise

Simply using Notebook, Version 1, a sheet of styled cards was generated.

I then moved on to Gemini, beginning again with pedagogical design:

1. Knowledge Deployment & Skill Parity (Aleven et al. & Literat et al.) 
2. Game-Based Learning Principles (Gee, 2004)
3. Media Literacy & Social Discourse Principles (Hobbs, 2010)
4. Navigating Design Tensions: Non-political abstraction vs. youth relevance, Youth fun vs. educator rigor, Simplicity vs. depth

This conversation was saved as lamboozled_pedagogy_constraints.md The rules in the card box were OCR'd and added to the LLM as rules.txt.

Around this time, the annotated spreadsheet of 101 cards was validated to 100%. Now that spreadsheet of information had to be formatted in the <article> structure. The results of my Gemini chats generated lamboozled_card_taxonomy, so the annotated .csv could be discarded.

Next up was the Action Cards.  I remember in the beginning of fine tuning this spec telling AI to "take the instructions (from the spreadsheet and then in the <article>) literally."  Because the original LAMBOOZLED! card deck was so well written, it wasn't difficult to get the rules for the Action Cards working. Having a well constructed semantic structure for the `id` field was also helpful.

The next spec up was the state machine.  This is where I started losing mastery of the code.  The flow map is correct, and the different states are connected back to the original Notebook research.  "DOM-as-Database hydration," explicit HTML semantics, and a single-screen `100dvh` persistent layout were the overall design conditions.

The last document I made in Gemini was a "bootup" list.  At this point, code making, I migrated all of the specs, etc., over to my VSCode CoPilot/GitHub workspace.  

At this point, the end of the semester started to loom, so I had to take some shortcuts to get a prototype over the finish line.  I decided to go with one player, and 2 "Sheepbots".  So most of the research had to be "shortsuited."  So even though the spec documents are solid, the actual coding only used a narrow subset of the parameters.  If I went to a next iteration, I believe I could simply reuse the specs, but remove the Sheepbot limitation, and see how the code would play out.

The resulting index.html, style.css and /js are uploaded to ubercrawl.net/5003-fin.