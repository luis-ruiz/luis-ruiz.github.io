---
name: web-craft
description: Art-direction rubric for this personal site. Use whenever a task touches layout, typography, colour, imagery, motion or copy on lruiz.mx — before proposing a visual change and again before calling it done. Derived from the motion-graphics skill `motionmaxxing` (measured motion doctrine, 4,300 movements from 53 professional pieces); its "never ship" catalog and default-reach checks are adapted here from film to page. Pairs with `modern-web-guidance` (how to build it) and `design-taste-frontend` (anti-slop house rules and browser gates).
---

# web-craft

Judgment for this site's art direction. `modern-web-guidance` answers *how* to build a thing; `design-taste-frontend` answers *what a company site looks like*; this skill answers *what this site is allowed to be*, and stops the agent from shipping the average of its training data.

`<skill>` is this folder. `references/` holds the film-derived doctrine verbatim (Apache-2.0, see `LICENSE` and `../PROVENANCE.md`). Read `references/slop.md` before a visual proposal and before declaring a page finished.

## What the content is

A working software director with 25+ years in education technology, now building with AI and autonomous agent teams, who photographs in black and white. The site is a person, not a product. Every visual decision is justified against that sentence or it does not ship.

## Signatures (do not lose these)

These are what the owner recognises as his own. Changing any of them is a decision for the human, never a side effect of a refactor:

1. **Real black-and-white photography.** Not stock, not generated, not a colour photo desaturated as an afterthought. The photographs are the evidence that the person exists.
2. **Hand-drawn strokes.** SVG generated at build time with `rough.js` (`scripts/generate-sketches.mjs`), drawn in on entry via `stroke-dashoffset`. Never replace them with icon-font glyphs, badges or decorative gradients.
3. **Warm paper, warm black.** The ground reads as paper (`#FAFAF8`) and the ink as warm black (`#1A1A18`), never pure `#FFF` on `#000` and never a cold grey field.
4. **Editorial contrast.** A serif voice for statements, a sans for apparatus. Type carries the craft; there is no illustrated mascot doing the work.

A `design/system.md` file, once it exists, is the contract for the tokens above. No agent changes a token because a new component wanted it.

## Never ship on this site

Adapted from `references/slop.md` ("Never ship", N1–N25). Each of these is what an agent produces when no decision was made:

1. **Deck layout**: held left-aligned headline block, kicker above headline, "headline left, device right".
2. **Generic web-component UI**: rounded card + status dot + "label — value", zinc greys, skeleton bars, three-circle toolbar.
3. **Invented proof**: stat walls, "trusted by" logos the person has no relationship with, testimonials that were never said, invented metrics for real projects.
4. **Slogan copy**: "Not just X. It's Y.", "Unlock", "Meet X", "the future of", triplets of one-word sentences.
5. **Page chrome/HUD**: counters ("01 / 06"), tracked-caps section labels as decoration, progress rails, timecodes, corner brackets.
6. **House-style defaults used as if chosen**: giant cropped word, gradient text, a glowing orb/blob, a colour flood or circle wipe between sections, a dot that morphs into the logo, typewriter headline with a caret.
7. **Flat swatch grounds**: a small card floating on a void, per-section background colour changes with no compositional reason.
8. **Self-certification**: "looks great", "modern and clean", any visual claim without a screenshot or a gate number behind it.

Two more from `design-taste-frontend` that bind here: no caption or description under a visual (credits go in one footer line), and no drawn look-alikes of real brand logos.

## The one permission this site grants itself

`design-taste-frontend` bans scroll-triggered fades on cards and sections. This site's whole entrance language has been scroll-revealed blocks. Resolution, and it is not negotiable per-component:

**There is exactly one dealt moment per page, and it is the entrance.** The hero assembles once on load (`data-enter`); after that, content arrives by *revelado* — clip-path, mask, scale inside a frame, stroke draw — not by opacity fade on a wrapper. A block that needs a fade to feel alive has no composition; fix the composition.

So: fades on cards and sections are OUT, including where they exist today. `references/slop.md` Part 0 and Part 1 are the reference for the alternatives.

## The review loop (two passes, never three)

1. Before proposing: run `references/slop.md` Part 0 against the plan — name what this page is for in one sentence, then check each choice against it.
2. Build.
3. Look at it at 1440, 1024, 768 and 390 via `design-taste-frontend`'s checker (`node .agents/skills/design-taste-frontend/scripts/consistency.mjs`) and its finish gate (`gate.mjs`).
4. Mark each rubric item PASS / FAIL / JUSTIFIED. A justified fail names the page-level decision that allows it. Gates are never justified.
5. Fix the three highest-impact fails; re-check once. Do not polish past the second pass.
6. Write what you looked at and what the numbers were. Never certify your own work as good.

## Motion on a web page (from `references/`)

- Cut on movement, never at rest: if a section arrives, something inside it is still settling when the next one enters.
- Entrances decelerate from oversize; nothing grows from zero.
- Almost nothing fades between scenes — arrive by moving, cutting or unmasking.
- Durations: micro-interactions 120–200 ms, section entrances 400–600 ms, never a 1 s+ block fade.
- Web translation of the film rules lives in `references/motion.md`; timings for type and layout in `references/type.md` and `references/layout.md` (read section 0 on page chrome).
