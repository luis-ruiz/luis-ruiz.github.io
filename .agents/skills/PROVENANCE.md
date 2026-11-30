# Vendored skills — provenance

Pilot of project-scoped agent skills for **Pi only**. Nothing here is installed globally: `~/.claude/skills`, `~/.config/opencode/skills` and `~/.pi/agent/skills` are untouched, so Claude Code and OpenCode see exactly what they saw before.

Pi discovers project skills at `.agents/skills/<name>/SKILL.md` (Agent Skills spec; searched from the working directory up to the repository root).

## Version control

`.agents/` is listed in `.gitignore`: the vendored trees are third-party content and are **not** committed. This file is the only exception — it is tracked explicitly with `git add -f .agents/skills/PROVENANCE.md`, so the pilot can be reproduced from the repository without carrying ~2,500 upstream files and their diffs.

Anything that changes the skill set has to be recorded here, because a fresh clone will not have the skills until the clone step below runs.

| Skill | Source | Commit | Licence | What was kept |
|---|---|---|---|---|
| `modern-web-guidance` | https://github.com/GoogleChrome/modern-web-guidance | `2b4aa13` | Apache-2.0 (`LICENSE`) | `SKILL.md` + `guides/` (211 guides, 269 features across 17 disciplines). Unmodified. |
| `design-taste-frontend` | https://github.com/Leonxlnx/taste-skill | `952435f` | MIT (`LICENSE`) | `SKILL.md` (frontmatter trimmed, see below), `references/` (21 files), `scripts/` (5 gates), `library/` (`palettes.json`, `type.json`). |
| `web-craft` | `~/Develop/video-factory/.pi/skills/motionmaxxing` (local) | n/a | Apache-2.0 (`LICENSE`) | `references/{slop,type,layout,brand}.md` verbatim; `SKILL.md` written for this project. |

## Deliberate deviations

0. **`scripts/gate.mjs` is not vendored.** It is the interactive build-loop gate: it needs a
`.taste-skill/build.json` ledger that `--start` creates and that our workflow never produces (this
project tracks work as tasks plus commits). `scripts/consistency.mjs` is the audit that matters
here — it renders the page and prints PASS/WARN/FAIL per rule — and it is self-contained. Dropping
`gate.mjs` keeps the skill honest about what it can actually enforce.
1. **`design-taste-frontend/SKILL.md`: the `hooks:` frontmatter block was removed.** It declares a Claude Code `Stop` hook; Pi has no such hook mechanism, and a stale hook in a vendored file is worse than none. The gates are run explicitly instead:
   - `node .agents/skills/design-taste-frontend/scripts/consistency.mjs <url>`
   - `node .agents/skills/design-taste-frontend/scripts/gate.mjs`
   The description and name are untouched.
2. **`design-taste-frontend/assets/` was excluded (~37 MB of example imagery), and with it the gallery tooling that cannot run without it** (`start.mjs`, `effects.mjs`, `icons.mjs`, `moments.mjs`, `photos.mjs`, `fx-gallery.template.html`, `fx-lab.template.html`). What remains is the self-contained audit path: `consistency.mjs`, `gate.mjs`, `perf.mjs`, `shoot.mjs`, `copy-lint.mjs` import only Node built-ins. Advisory messages inside `consistency.mjs` still name the removed gallery commands; that is cosmetic and is not edited.
3. **Vendored files are out of scope for this project's quality gates.** `.pi-lens.json` excludes `.agents/skills/` from scans and disables the rules that fire on third-party code for that path only. Findings inside `.agents/skills/` are never fixed here: editing a vendored file to silence a check is forbidden by `design-taste-frontend`'s own rules and destroys the ability to diff against upstream.
4. **`modern-web-guidance`'s CLI is not installed.** The skill's own workflow suggests `npx modern-web-guidance search|retrieve`; that CLI needs network and a running npm cache, so with a vendored copy the agent reads `guides/**/*.md` directly. `npx modern-web-guidance@latest search "…"` still works ad hoc if a search index is preferred.
5. **Telemetry**: the upstream CLI sends anonymous telemetry by default. Vendoring means the CLI never runs as part of the skill, so nothing is sent. If anyone does run it, `DISABLE_TELEMETRY=1`.

## Updating

```bash
cd /tmp && rm -rf sk-mwg sk-taste
git clone --depth 1 https://github.com/GoogleChrome/modern-web-guidance sk-mwg
git clone --depth 1 https://github.com/Leonxlnx/taste-skill sk-taste
cd -  # back to the repo
rsync -a --delete /tmp/sk-mwg/skills/modern-web-guidance/ .agents/skills/modern-web-guidance/ --exclude LICENSE
cp /tmp/sk-taste/skills/taste-skill/SKILL.md .agents/skills/design-taste-frontend/SKILL.md
rsync -a --delete /tmp/sk-taste/skills/taste-skill/references/ .agents/skills/design-taste-frontend/references/
rsync -a --delete /tmp/sk-taste/skills/taste-skill/scripts/    .agents/skills/design-taste-frontend/scripts/
rsync -a --delete /tmp/sk-taste/skills/taste-skill/library/    .agents/skills/design-taste-frontend/library/
```

After updating, re-apply deviation 1 (strip `hooks:` from the frontmatter) and bump the commit column above.
