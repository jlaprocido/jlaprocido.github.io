# Redesign prototype, December 2026

Branch `prototype/redesign-2026-12`. Plain HTML/CSS/JS, no build step, no dependencies beyond the Google Fonts the site already used (Newsreader, IBM Plex Sans).

## What changed
- `index.html`: 86 KB to about 19 KB. The tab-switching single page is now one scrolling page (Work, Resume, About, Contact). The bundled Pretext text-layout library and its hero-name fitting are gone; CSS does the job.
- `css/style.css` and `js/main.js` were unused leftovers from an older version. They are now the real stylesheet and script (the old inline CSS/JS is removed).
- All real content is kept: hero copy, three projects (live bot stats still fetched from the dashboard, snapshot fallback in the HTML), six resume entries, three research reports, about text, facts, skills, 12 photos, links.
- Removed as redundant, not as content: the "What I'm building on the side" list in About (the Work section now shows the same three projects and questions) and the duplicate "I turn messy financials..." lede (it is the hero headline). The "last updated October 2026" footer line was replaced with "Prototype redesign, December 2026".

## Principle to choice
| Principle (source: frontend-design-principles) | Concrete choice |
|---|---|
| One primary CTA per view, largest and highest contrast | Solid green 56px pill in each view: hero "See my work", Work "Open live dashboard", Resume "Download resume (PDF)", Contact "Email me" (white on dark). Everything else is an outline button or text link. |
| Thumb zone on mobile | Floating nav sits at the bottom edge on phones. Hero text comes before the photo so the primary CTA is above the fold at 390x844 (full width). |
| 6-12px inside a group, 24-48px between groups | CSS tokens `--in: 10px` and `--between: 40px` used for gaps and margins throughout. Section padding is larger on purpose. |
| Same look = same function | Solid pill = primary action, outline pill = secondary, underlined text = link, chevron row = expand. No other styles are used for those jobs. |
| Exactly one deliberate pattern break per view | Hero: the italic green accent word with a sky underline. Work: the single dark live-stats card. Resume: none beyond the section's tinted band (kept calm on purpose). About: the single tilted headshot. Contact: the one inverted dark block. |
| Nav 3-5 items, key links first, final action last | Four items plus the brand mark: Work, Resume, About, Contact. Contact is last and outlined as the final action. |
| Progressive disclosure | Resume entries are `<details>` (first one open, "Expand all" button). Trading-algorithm detail ("How it works") and the GTM four stages are collapsed. |
| Padded targets, min 44px | Nav links, buttons, summaries, text links, carousel arrows are at least 44px tall (checked in the browser: no link/button/summary under 44px). |
| Contact form: only needed fields, clear confirmation | No form (none existed; a mailto avoids a backend). Contact offers "Email me" and "Copy email". Copy gives instant inline confirmation ("Copied" on the button plus a status line) and a specific fallback message if the clipboard is blocked. |
| Feedback under 400ms, animate only transform/opacity | Hover/active transitions are 180-250ms on transform, color and opacity only; the accent underline draws with `scaleX`; the live dot pulses with opacity. All motion is off under `prefers-reduced-motion`. |
| Lazy-load images | Every image below the hero has `loading="lazy"` and `decoding="async"`. The hero image has `fetchpriority="high"`. |
| Hint continuation with a cut-off card | The photo strip uses scroll-snap with cards at 62% width (max 280px), so the next card is always partly visible, plus 48px prev/next buttons. |
| Accessibility | Skip link, semantic landmarks (nav, main, section, footer), visible 3px focus rings, native `<details>` keyboard behavior, alt text kept, contrast on cream/green about 7:1 for body and links. |

## References
- designspells.com (per the vault note of 2026-11-09, not re-browsed this session): large serif headline with one accent word; floating pill nav; small polish details (underline draw, button lift, live-status pulse, tilted photo).
- styles.refero.design vocabulary (same note): "warm cream editorial spread" for the paper/ink palette, with Tulane green as the accent and a dark "midnight" block reserved for the live card and contact.

## Verification
- Served with `python -m http.server`; screenshots at 1280x800 and 390x844 in `docs/screenshots/`.
- No horizontal overflow at either width, no broken images, no touch target under 44px, "Expand all" works.

## Known gaps
- I did not browse designspells.com or styles.refero.design live; the style direction relies on the vault's recorded notes.
- Not tested in Safari/Firefox or on a real phone. `backdrop-filter` has a solid fallback color but is unverified in old browsers.
- The clipboard "Copied" success path was not confirmed in the headless browser (the fallback message path exists).
- Live stats rely on the dashboard's `.stat` markup; if it changes, the HTML snapshot (dated 2026-10-16) stays on screen.
- Resume and project facts are carried over unchanged from the old page and were not independently verified. The Lightspeed bullets are the owner's existing public copy.
- Open Graph image and metadata are unchanged.
