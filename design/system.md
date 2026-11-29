# Design system — lruiz.mx (synced 2026-11-29)

Contract for the tokens this site actually ships. Extracted **read-only** from the
sources named on every line. No invented values: where the project defines no token
(spacing, radius, shadows have **no** custom properties), the recorded values are the
Tailwind v4 utility values observed in the components, labelled as such.

Board: `design/system.html` (1440 px).

## Sources read

- `src/styles/global.css` — all custom properties (`@theme`, `:root`), base layer, sketch draw-in
- `src/components/sections/SectionHero.astro` — hero composition, type roles
- `src/components/sections/SectionSkills.astro` — narrative, category label, tech chip
- `src/components/sections/SectionPhotography.astro` — photo grid geometry, photo treatment
- `src/components/sections/SectionAbout.astro` — about body
- `src/components/ui/FooterLinks.astro` — footer link
- `scripts/generate-sketches.mjs` — rough.js stroke parameters

## Colour

| Token | Value | Usage |
| --- | --- | --- |
| `--color-background` | `#fafaf8` | Warm paper ground: `body` background; hero photo overlay at 60% (`bg-background/60`) |
| `--color-ink` | `#1a1a18` | Warm black: body text, all headings, tech-chip text and borders, sketch stroke colour |
| `--color-slate` | `#64748b` | Secondary/apparatus text: hero role line, section intros, category labels, footer links |
| `--color-accent` | `#2b3a52` | Deep slate-blue: hover accents, focus outline (`outline: 2px solid` on skip link), avatar ring at 20% |

Opacity derivations in use (same tokens, Tailwind alpha utilities, per component sources):
`text-ink/80`, `text-ink/85` (serif narrative), `border-ink/20` (chip border), `border-ink/10`
(footer top rule), `bg-background/60` (hero readability overlay), `ring-accent/20` (avatar ring),
`text-slate/30` (footer separator dot). No other colours exist. Signature (`.agents/skills/web-craft/SKILL.md`):
the ground must read as warm paper and the ink as warm black — never `#FFF` on `#000`, never a cold grey field.

Source: `src/styles/global.css` (`@theme`), usages in the section components above.

## Typography

| Token | Value | Usage |
| --- | --- | --- |
| `--font-serif` | `'Lora', Georgia, serif` | Voice of statements: `h1`–`h6` (base layer), hero passion line, skills narrative |
| `--font-sans` | `'Inter', system-ui, sans-serif` | Apparatus: body, role line, category labels, chips, footer links, skip link |

Observed scale (Tailwind v4 utility values found in the components; no font-size custom properties exist):

| Role | Face | Size (base / md / lg) | Notes |
| --- | --- | --- | --- |
| Hero name (`h1`) | serif | 3rem / 4.5rem / 6rem (48 / 72 / 96 px) | `leading-[1.1]`, sentence case, `text-ink` |
| Hero role line | sans | 1.125rem / 1.25rem (18 / 20 px) | `text-slate` |
| Hero passion | serif | 1rem / 1.125rem (16 / 18 px) | `text-ink/80`, `leading-relaxed` |
| Section heading (`h2`) | serif | 1.875rem / 2.25rem (30 / 36 px) | `text-ink` |
| Narrative / about body | serif | 1.125rem / 1.25rem (18 / 20 px) | `text-ink/85`, `leading-relaxed` |
| Section intro | sans | 1rem / 1.125rem (16 / 18 px) | `text-slate` |
| Category label (`h3`) | sans | 0.875rem (14 px), medium, uppercase, `tracking-widest` | `text-slate` |
| Tech chip | sans | 0.875rem (14 px) | `text-ink` |
| Footer link | sans | 0.875rem (14 px) | `text-slate`, hover `text-accent` |
| Skip link | sans | 0.875rem (14 px) | ink bar, background token as text colour |

Sources: `src/styles/global.css` (`@layer base`), `SectionHero.astro`, `SectionSkills.astro`,
`SectionPhotography.astro`, `SectionAbout.astro`, `FooterLinks.astro`.

## Spacing

No spacing custom properties are defined anywhere in the sources. The rhythm below is the
Tailwind v4 default scale as used by the components (recorded, not invented; not tokens):

| Value | Where |
| --- | --- |
| 24 px (`px-6`) | Page gutter, every section and the footer |
| 96 px / 128 px (`py-24` / `md:py-32`) | Section vertical padding |
| 16 px (`gap-4`, `gap-6`) | Photo grid gutters, footer link gap |
| 8 px (`gap-2`) | Chip wrap gap, icon–label gap |
| `max-w-3xl` (768 px) | Hero text, skills block, footer inner width |
| `max-w-5xl` (1024 px) | Photography block width |
| `space-y-10` (40 px) | Between skill categories |
| 200 px (`auto-rows-[200px]`) | Photo grid row height |

Source: the section components listed above (Tailwind v4 default `--spacing: 0.25rem` chain).

## Radius

No radius custom properties are defined. Observed values:

| Value | Where |
| --- | --- |
| 0.25rem (`rounded-sm`) | Tech chip; skip link bottom corners (`border-radius: 0 0 0.25rem 0.25rem` in `global.css`) |
| 9999px (`rounded-full`) | Avatar |

Sources: `SectionSkills.astro`, `global.css` (`.skip-link`), `SectionHero.astro` (Tailwind v4 default radius chain).

## Shadows

None defined in any source. The site uses no box-shadows.

## Motion

| Token | Value | Usage |
| --- | --- | --- |
| `--sketch-draw-duration` | `0.8s` | Stroke draw-in of rough.js SVGs: `stroke-dasharray: 2000; stroke-dashoffset: 2000` → `stroke-dashoffset: 0`, `ease-out`, fired by `.is-visible` |

Durations observed in components (no custom properties): `200ms` chip/link hover `transition-colors`,
`500ms` photo hover, `0.8s` sketch draw. Global `prefers-reduced-motion: reduce` override crushes
every animation/transition to `0.01ms` and forces `scroll-behavior: auto` (`src/styles/global.css`).

House motion law (`.agents/skills/web-craft/SKILL.md`, "The one permission this site grants itself"):
exactly **one** dealt entrance per page — the hero on load (`data-enter`); afterwards content arrives by
*revelado* (clip-path, mask, scale inside a frame, stroke draw), **never** opacity fade on a scrolled block.

Sources: `src/styles/global.css` (`:root`, `@keyframes draw-in`), `SectionSkills.astro` (200 ms), `SectionPhotography.astro` (500 ms).

## Imagery and strokes

- Photography: real black-and-white photographs only (`src/assets/photos/landscape-0{1..6}.webp`).
  Treatment: `grayscale contrast-[1.1]`, hover returns colour (`hover:grayscale-0`, 500 ms).
- Hand-drawn strokes: rough.js output (`scripts/generate-sketches.mjs`) — `roughness` 1.2–2.0,
  `strokeWidth` 1.0–1.8, stroke `#1A1A18`. Assets: `hero-decoration.svg` (280×100 corner brackets
  + accent line), `skills-underline.svg` (320×18 single underline), `about-decoration.svg` (160×70
  mountain line). Drawn in on entry via stroke-dashoffset; never replaced by icon fonts or gradients.

## Component rules

### Section heading
`h2`, serif, 30/36 px, `text-ink`, centred over its intro in the current build
(`SectionPhotography.astro`). Headings are statements, not labels.

### Body — two voices
Serif (`Lora` stack) carries statements and narrative at `text-ink/80–85`, `leading-relaxed`;
sans (`Inter` stack) carries apparatus at `text-slate`. Both wrap at `max-w-3xl`.

### Tech chip
`inline-block px-3 py-1 text-sm text-ink border border-ink/20 rounded-sm bg-transparent
hover:border-accent/40 transition-colors duration-200` (`SectionSkills.astro`).
Groups wrap with `gap-2` under a sans category label.

### Photo cell
Grid: 1 column → `md:grid-cols-3`, `auto-rows-[200px]`, `gap-4`, inside `max-w-5xl`.
Spans: photo 1 = col-span-2 + row-span-2 (2×2, aspect 1.628 at md), photo 4 = row-span-2
(tall, aspect 0.795), others single (aspect 1.653). Image: `object-cover grayscale
contrast-[1.1] hover:grayscale-0 transition-all duration-500` (`SectionPhotography.astro`).

### Footer link
`inline-flex items-center gap-2 text-slate hover:text-accent transition-colors duration-200 text-sm`
with an 18 px inline SVG stroke icon (`stroke="currentColor"`), separated by a `text-slate/30`
middot; footer closes with `border-t border-ink/10` (`FooterLinks.astro`).

### Sketch stroke
Inline rough.js SVG paths, `stroke="#1A1A18"`, `stroke-linecap="round"`, drawn on entry
(0.8 s ease-out dashoffset). Hero decoration sits at 8% opacity behind hero content
(`SectionHero.astro`).
