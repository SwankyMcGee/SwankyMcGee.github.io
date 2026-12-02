# The Learning Toolshed

**Sensory-friendly tools for autistic classrooms.**

The site behind the collection — the menu and staff resources for every tool.

**Live: `https://swankymcgee.github.io/`**

## Structure

| Page | What it is |
|---|---|
| `index.html` | Home — logo hero (`toolshed-logo.png`, transparent, straight on the themed background), chooser **doors** (Tools / Resources / The Ideas Engine), jump-back card, quick links, what's-new ribbon |
| `tools.html` | Tools hub — grouped cards (Practice activities, Teaching tools) + The Ideas Engine, rendered from `site-manifest.json` |
| `ideas.html` | The Ideas Engine — themed suggestion form; posts to a Google Sheet via the Apps Script backend |
| `ideas-engine/` | Backend for the Ideas Engine — `Code.gs` (the Apps Script) + `SETUP.md` (deploy steps) |
| `resources.html` | Resources hub — dropdown picks the tool, then its resource cards load on the page |
| `resources/` | Staff resources, **one folder per tool**: `resources/<tool>/quick-start.html`, `guide.html`, `troubleshooting.html` for all five tools, plus the Work Cycle Timer's `settings-ref.html`, `scenarios.html` and `glossary.html` |
| `quick-start.html` … `glossary.html` | Redirect stubs — the six old root URLs, each sending browsers and bookmarks to `resources/work-cycle-timer/…` |
| `site.css` | Shared styling + print styles for every page |
| `site.js` | Shared color palette — applies the remembered theme before first paint, injects the 🎨 Palette header button on every page, and holds `TOOLS` (the list behind the Ideas Engine's tool dropdown) |
| `toolshed-logo.png` | The home hero logo — cartoon shed + wordmark (600×335, transparent background) |
| `toolshed-logo-light.png` | Light-wordmark twin of the logo, swapped in by `site.css` on the dark palettes (same art, same transparency) |

The tools themselves live in **their own repos** and are served from their own
Paths on the same domain:

- Work Cycle Timer — `work-cycle-timer` repo at
  `https://swankymcgee.github.io/work-cycle-timer/timer.html`
- Math Playground — `math-playground` repo at
  `https://swankymcgee.github.io/math-playground/`
- Word Workshop — `word-workshop` repo at
  `https://swankymcgee.github.io/word-workshop/`
- Morning Work — `morning-work` repo at
  `https://swankymcgee.github.io/morning-work/`
- Our Day — `our-day` repo at
  `https://swankymcgee.github.io/our-day/`

All read and write the same `localStorage` keys as this site, so the palette
picked here shows up in the tools and vice versa.

## What's-new ribbon

The home ribbon is the site's patch note. **Update it with every major
patch**: rewrite the text in `index.html` and bump `NEWS_VERSION` in
`site.js` to match. The version is the dismissal key — bumping it
re-shows the ribbon for everyone, including people who dismissed the
previous one.

## Adding a tool

Everything about *which tools exist* lives in one file now:
**`site-manifest.json`** at the site root. The Tools hub, the Resources
hub and the Ideas Engine's "Which tool is it for?" dropdown all read it,
and so does the Toolshed Admin app (through the backend's
`action=manifest`). Add a tool there and every surface picks it up —
including the app, with no app release.

1. Ship the tool's app in its own repo with its own GitHub Pages path
   (e.g. `/some-tool/`).
2. Add the tool to `site-manifest.json`: an entry in `tools` with its
   `id` (a stable slug — this is the key, not the name), `name`,
   `path`, `blurb` and `group` (a `toolGroups` id — `"practice"` for
   student-facing practice activities, `"classroom"` for teacher-forward tools;
   anything else lands in a fallback "More tools" section).
3. Add its staff resources in **`resources/<tool-id>/`** — three pages,
   `quick-start.html`, `guide.html` and `troubleshooting.html`, each
   linking back to the site root with `../../` prefixes. Then add one
   `pages` entry per page in the manifest with `"kind": "resource"`,
   the tool's `id`, and a `blurb` (the Resources hub prints it on the
   card). Add the same paths to `PAGE_NAMES` in `site.js` so the home
   page's jump-back card can name them.
4. Every new page needs `<script src="site.js"></script>` in its `<head>`
   right after the site.css link — it applies the shared palette before
   first paint (no flash), adds the 🎨 Palette button to the header, and
   registers the page's usage. Palettes come from the timer's setting
   (`localStorage["workCycleTimer.settings.v1"].theme`); a tool with its
   own theme UI should read and write that same field (patching one field
   of the parsed JSON, never overwriting the rest) so every page and tool
   stays in step. Keep `THEMES` in `site.js` identical to the app's
   `THEMES` in its `app.js`. If you add a **dark** palette, also add
   its selector to the logo-swap rule in `site.css` (the hero
   wordmark is dark slate — dark palettes get
   `toolshed-logo-light.png`).

`TOOLS` at the top of `site.js` is only the fallback for when the
manifest can't be fetched — keep it roughly in step, but forgetting it
can't break anything.

If a page is visited that isn't in the manifest, the admin app shows it
under "Not in the registry" on the Usage tab. That list is the to-do:
each row is a `pages` entry waiting to be written.

## Publishing

Stage the files you touched **by name** (`git add <file>…` — never
`git add -A` here; unrelated work-in-progress must stay out of the
commit) → `git commit` → `git push`. Pages rebuilds in about a minute.
Check with
`gh api repos/SwankyMcGee/SwankyMcGee.github.io/pages/builds/latest`.

Materials dated **November 2026** to match the tools' state.
