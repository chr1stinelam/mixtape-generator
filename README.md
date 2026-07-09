# 🎧 Mixtape Generator

An AI-powered playlist generator that turns a handful of songs (and *why* you
like them) — or just a vibe, mood, or lyric fragment — into a curated
playlist, styled like a mixtape: a generated tape name, handwritten-style
liner notes, and a track-by-track "why this fits."

**[Live Demo →](https://mixtape-generator-alpha.vercel.app/)**
Please don't spam requests it charges my Claude API heh

---

## What it is

Most "playlist generator" tools genre-match on keywords. This one is built to
take emotional and sonic nuance seriously — "breakup songs about hating my
ex" and "breakup songs where I still love them" are treated as genuinely
different requests, not the same "breakup" tag with different adjectives.

There are two ways to generate a mixtape:

- **Seed songs mode** — add one or more songs, each with a note on *why* you
  like it (the lyrics, the bassline, the overall vibe, a specific artist
  quality). The model uses that stated reason to decide what to actually
  match on — if you say "the bassline," it prioritizes sonic/rhythmic
  similarity over lyrical theme.
- **Vibe mode** — free-text description of a mood, scene, or feeling, no
  seed songs required.

The result is presented as a mixtape: a generated title (like a handwritten
cassette label), a tracklist with liner-note-style reasoning per song, and —
when Spotify is configured — real album art and inline 30-second preview
playback per track via Spotify's official embed player.

## Why I built this

I wanted to explore whether an LLM could genuinely interpret *why* someone
likes a song — not just its genre or era — and use that as a steerable axis
for recommendation, rather than treating "music taste" as a single flattened
signal. It ended up being a good exercise in prompt design for nuance
(getting the model to actually differentiate emotionally adjacent requests),
secure API architecture (keeping both the Anthropic key and Spotify secret
fully server-side), and graceful degradation (the core experience works with
zero external integrations, and gets progressively richer as Spotify is
added).

## Tech Stack

- **React (Vite) + Tailwind + Framer Motion** — frontend UI and the
  cassette-recording / J-card reveal animations
- **Node/Express** — backend API layer; all Claude API calls happen
  server-side only, the key is never exposed to the client
- **Claude API** — interprets the seed songs/reasons or vibe description and
  generates the tracklist, mixtape title, and per-track liner notes as
  structured JSON
- **Spotify Web API (client-credentials flow, optional)** — server-side
  track lookup for album art, Spotify links, and inline preview playback via
  Spotify's official oEmbed player. This flow requires no user login and no
  Premium account, since it's app-level auth only, not user OAuth
- **Vercel serverless deployment** — same Express app runs locally and as a
  single serverless function in production, so routing logic lives in one
  place

## Project Structure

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

## Getting Started

```bash
npm install
cp .env.example .env
# add your ANTHROPIC_API_KEY to .env
npm run dev
```

Open `http://localhost:5173`. `ANTHROPIC_MODEL` and `API_PORT` already have
sensible defaults. Spotify variables are optional — the app runs fine without
them, just without album art or inline preview playback.

### Optional: Spotify album art + inline preview playback

Register a free app at the
[Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
(default Development Mode is sufficient — this only uses the
client-credentials/app-auth flow for search, not user login, so it isn't
subject to any user allowlist and doesn't require Spotify Premium for anyone
using the app). Then set:

```
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
```

The server looks up each generated track by title + artist and only accepts
a match if both plausibly match the search result, to avoid wrong-song
mismatches. A confident match unlocks real album art, a "listen on Spotify"
link, and an inline ▶ preview player per track (official oEmbed iframe — no
login or Premium required to hear it). Unmatched tracks show a "not
available to preview" label and stay in the list; nothing breaks.

The Spotify client secret is only ever read server-side
(`server/lib/spotify.js`) to mint a client-credentials token — the browser
never sees it, and no OAuth/login flow is involved anywhere in the app.

## Deploying to Vercel

1. Push the repo to GitHub and import it in Vercel, or run `vercel` from the
   project root.
2. In **Project Settings → Environment Variables**, add:
   - `ANTHROPIC_API_KEY`
   - `ANTHROPIC_MODEL` (optional, defaults to `claude-sonnet-4-6`)
   - `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` (optional)
3. Redeploy after adding env vars so the serverless function picks them up.

`vercel.json` routes `/api/*` to the serverless function and everything else
to the built frontend.

## Skills & Concepts Demonstrated

`Prompt Engineering` `LLM-Backed Product Design` `API Integration (Anthropic + Spotify)` `Secure Server-Side Secret Handling` `Serverless Architecture` `Graceful Degradation / Progressive Enhancement` `React` `Framer Motion / Animation Design` `Structured Output Parsing (JSON)` `Product Thinking`

## Future Improvements

- Save mixtapes to a real Spotify playlist (requires user OAuth login —
  scoped as a personal-use feature given Spotify's 2026 developer policy
  changes, which limit Development Mode apps to 5 authorized users)
- Shareable mixtape links
- A "swap this track" option per song if a match feels off
