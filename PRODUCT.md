# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Film enthusiasts who log movies on Letterboxd and listen to music on Spotify, looking to turn their recent film diary into discoverable, saveable Spotify playlists.

## Product Purpose

Letterfy connects a user's public Letterboxd diary (via RSS) to Spotify's playlist catalog so they can browse their recent watches, preview matching soundtracks and curated playlists inside the app, and save them to their Spotify library in one click.

## Positioning

Zero-friction bridge between Letterboxd and Spotify: no Letterboxd login or API key is required (public RSS only), paired with client-side Spotify OAuth PKCE for instant playlist previewing and library saving.

## Operating Context

Used on desktop and mobile web browsers (including local HTTPS development and live production at `https://lf.crda.dev`), often during or right after watching a film when a viewer wants to revisit its score or vibe.

## Capabilities and Constraints

- Fetches up to 20 recent public Letterboxd diary entries via RSS proxy (`/api/rss` on Vercel, `/letterboxd-proxy` in Vite dev).
- Persists up to 3 recent Letterboxd usernames in `localStorage` (`letterboxd_search_history`) with quick-access shortcuts and auto-prefill.
- Authenticates with Spotify via client-side OAuth2 PKCE (`js-sha256` fallback) and preserves user/expanded-film state across the OAuth redirect.
- Caches Spotify playlist searches in memory per session and persists saved playlist IDs in `localStorage` (`spotify_saved_playlist_ids`) with save/unsave toggle.
- Previews playlists via Spotify's official web embed player.
- Technical stack: React 19, Vite 8, vanilla CSS, `lucide-react`, Vercel serverless functions.

## Brand Commitments

- Name: **Letterfy** (`https://lf.crda.dev`).
- Visual direction confirmed by user: **Hi-Fi / Liner Notes (dark technical)** — inspired by vinyl sleeves and projection cue sheets, crisp hairlines, structured grid, sharp typography.

## Evidence on Hand

- Live RSS movie data (title, year, poster URL, Letterboxd link) and live Spotify playlist search results (cover art, playlist name, owner, Spotify embed URL).
- Curated list of public demo Letterboxd profiles (`popularUsers`) for visitors without an account.
- No fabricated metrics, testimonials, or unimplemented features.

## Product Principles

- **Immediate utility:** get from Letterboxd username to playable soundtracks in two clicks.
- **No unnecessary friction:** public RSS first, Spotify login only when ready to search/save.
- **Tactile precision:** cinema and audio metadata presented with the clarity of physical liner notes.
- **Accessible by default:** native HTML semantics (`<dialog>`, real `<button>` controls, visible focus, reduced motion).
