# Design System — Letterfy

## Visual World: Hi-Fi / Liner Notes

Letterfy pairs cinema diaries with music soundtracks through the visual grammar of **vinyl sleeve liner notes and dark Hi-Fi audio equipment**: matte charcoal surfaces, crisp `1px` architectural hairlines, tabular-numeral metadata, and surgical Spotify green signal accents.

### What This System Refuses
- No gradient text or neon radial glow halos.
- No decorative glassmorphism (`backdrop-filter: blur`) or nested cards.
- No ghost cards (never stack soft drop shadows under hairline borders on flat layout panels).
- No Unicode glyphs standing in for icons.

## Color Tokens (`src/index.css`)

| Role | Token | Value | Usage |
|---|---|---|---|
| Ground | `--bg-ground` | `#0b0c0e` | Page background, input inset |
| Surface | `--bg-surface` | `#111317` | Primary modules, expanded diary rows, modal frame |
| Elevated | `--bg-elevated` | `#171a20` | Chips, thumbnails, skeleton placeholders |
| Hover | `--bg-hover` | `#1c2028` | Secondary control hover state |
| Subtle Border | `--border-subtle` | `#232730` | Hairline dividers, section rules, row separators |
| Strong Border | `--border-strong` | `#343a47` | Interactive hover borders, modal frame |
| Primary Ink | `--ink-primary` | `#f2f1ec` | Headings, film titles, primary labels |
| Secondary Ink | `--ink-secondary` | `#9ca3af` | Body copy, subtitles, playlist owners |
| Muted Ink | `--ink-muted` | `#7c8391` | Technical metadata, track indices, placeholders |
| Signal Accent | `--accent-signal` | `#1ed760` | Primary CTA, connected status LED, active track index, saved state |
| Danger Accent | `--accent-danger` | `#f87171` | Error banners, unsave hover affordance |

## Typography

- **Primary & Display (`--font-sans`):** `Archivo` (400, 500, 600, 700, 800). Tight negative tracking (`-0.035em` on hero display, `-0.03em` on diary headings) with `text-wrap: balance`.
- **Technical Data (`--font-mono`):** `JetBrains Mono` with `font-variant-numeric: tabular-nums`. Reserved strictly for real data: tracklist indices (`01`, `02`), film release years, and film counts.

## Component Grammar

- **Header:** 68px hairline-bounded bar with solid brand mark and Spotify connection indicator (green status dot when connected).
- **Landing:** Asymmetric 2-column grid (`1.15fr / 0.85fr`) pairing bold editorial display copy with a flat, hairline-framed input module.
- **Diary Ledger (`AccordionItem`):** Full-width hairline-separated rows (`article > h2 > button[aria-expanded]`) showing track index, 2:3 film poster thumbnail, title + mono year, and rotating chevron.
- **Playlist Catalog (`PlaylistGrid`):** Flat sleeve grid with 1:1 cover buttons (play badge on hover), 2-line title clamp, and compact `Preview` / interactive `Save`–`Saved` / external link controls. Includes 3-slot matte skeleton loader during Spotify fetches.
- **Preview Modal (`PreviewModal`):** Native `<dialog>` opened with `showModal()`, `closedby="any"` + Safari outside-click fallback, and `overscroll-behavior: contain` on `:modal` and `::backdrop`.

## Browser Surfaces & Accessibility

- `color-scheme: dark`, themed `::selection`, `caret-color`, thin dark scrollbars, and `2px solid var(--accent-signal)` `:focus-visible` rings.
- All animations and transitions honor `@media (prefers-reduced-motion: reduce)`.
