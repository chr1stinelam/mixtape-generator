# Mixtape Generator

Give it a few songs and why you like them — or just a vibe — and it generates a
playlist styled like a mixtape, complete with a generated tape name and
handwritten-style liner notes.

- **Seed songs mode**: add one or more songs with a note on *why* you like each
  one (the lyrics, the bassline, the vibe, etc). The model uses that reason to
  decide what to match on.
- **Vibe mode**: describe a mood/scene/lyric fragment in free text. Emotional
  nuance is taken seriously — "breakup songs about hating my ex" and "breakup
  songs where I still love them" produce very different playlists.

## Stack

- React (Vite) + Tailwind + Framer Motion on the frontend
- Node/Express backend — all Claude API calls happen server-side only
- Optional Spotify Web API (client-credentials flow) for album art, track links, and inline 30-second preview playback via Spotify's embed player

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example env file and add your own key:

   ```bash
   cp .env.example .env
   ```

   Then open `.env` and set:

   ```
   ANTHROPIC_API_KEY=sk-ant-...your real key...
   ```

   `ANTHROPIC_MODEL` and `API_PORT` already have sensible defaults. Spotify
   variables are optional — leave them as placeholders and the app will run
   fine without album art or inline preview playback.

3. Run the app in dev mode (starts the Vite frontend on `:5173` and the
   Express backend on `:3001`, proxied together):

   ```bash
   npm run dev
   ```

   Open http://localhost:5173.

`.env` is gitignored — never commit it. `.env.example` is the checked-in
placeholder so the repo stays self-documenting.

### Optional: Spotify album art + inline preview playback

Register a free app at the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
to get a Client ID and Secret (the default **Development Mode** is sufficient
— this only uses the client-credentials/app-auth flow for search, not user
login, so it isn't subject to the 5-user development-mode allowlist and
doesn't require Spotify Premium for anyone using the app). Then set:

```
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
```

With these set, the server looks up each generated track by title + artist
via the Spotify Search API, and only accepts a match if the title and artist
both plausibly match the search result (to avoid wrong-song mismatches). A
confident match unlocks:
- real album art and a "listen on Spotify" link per track
- a small ▶ button per track that expands an inline Spotify embed player
  (official oEmbed iframe, no login/Premium required to hear the preview)

Tracks that can't be confidently matched just show a "not available to
preview" label and stay in the list — nothing breaks. If Spotify isn't
configured at all, the tracklist renders fully without any of this, exactly
as before.

The Spotify client secret is only ever read in `server/lib/spotify.js` and
used server-side to mint a client-credentials token — the browser never sees
it, and no Spotify OAuth/login flow is involved anywhere in the app.

## Deploying to Vercel

This repo is set up to deploy as a static frontend (`dist/`) plus a single
serverless function (`api/index.js`) that wraps the same Express app used in
local dev — so the routing logic only exists in one place
(`server/app.js`).

1. Push the repo to GitHub and import it in Vercel, or run `vercel` from the
   project root.
2. In **Project Settings → Environment Variables**, add the same variables
   from your `.env`:
   - `ANTHROPIC_API_KEY`
   - `ANTHROPIC_MODEL` (optional, defaults to `claude-sonnet-4-6`)
   - `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` (optional)
3. Redeploy after adding env vars so the serverless function picks them up.

`vercel.json` handles routing `/api/*` to the serverless function and
everything else to the built frontend.

## Project structure

```
src/            React frontend (Vite)
  components/   InputScreen, mode toggle, cassette loader, J-card reveal, etc.
  lib/          fetch helpers + localStorage "past mixtapes" persistence
server/
  app.js        Express app (routes + middleware) — shared by local + Vercel
  index.js      local dev entrypoint (app.listen)
  routes/       /api/mixtape and /api/spotify/enrich
  lib/          Anthropic + Spotify integration, kept server-side only
api/index.js    Vercel serverless entrypoint, re-exports server/app.js
```
