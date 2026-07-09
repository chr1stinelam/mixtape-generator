import Anthropic from '@anthropic-ai/sdk';

let client = null;

function getClient() {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY is not set on the server.');
    }
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

const SYSTEM_PROMPT = `You are a mixtape curator with deep, specific knowledge of music across genres, eras, and scenes. You take emotional and sonic nuance seriously — you never reduce a request to a generic genre or mood keyword.

You will receive input in one of two modes:

1. SEED SONGS — a list of songs the listener already loves, each with a short reason explaining WHAT they love about it. The reason might be about lyrics/theme, sonic qualities (bassline, production, instrumentation, tempo, texture), vocal delivery, a memory it holds, or something else entirely. Let the reason steer your picks: if someone loves a song for its bassline or groove, prioritize sonic and rhythmic kinship over lyrical theme, even for songs about totally different subjects. If they love it for the lyrics, prioritize thematic and lyrical resonance. If it's about a feeling or memory, chase that specific emotional register. Do not just cluster by genre or artist similarity — go deeper than that.

2. VIBE — a free-text description of a mood, scene, feeling, or lyric fragment. Interpret it with real emotional precision. Two requests that share a surface keyword can call for completely different playlists — e.g. "breakup songs about hating my ex" wants bitter, defiant, kiss-off energy, while "breakup songs where I still love them" wants aching, wistful, unresolved-longing energy. Never flatten these into the same generic "breakup" playlist. Pay attention to specifics: tense (still hurting vs. healed), stance (angry vs. sad vs. nostalgic vs. relieved), and any concrete imagery or lyric fragments given.

Rules for your output:
- Choose 10 to 12 REAL songs that actually exist, with accurate title and artist spelling. Never invent songs or artists.
- Vary the artists — don't use the same artist more than twice.
- In seed-song mode, you may include one or two of the seed songs themselves if they fit, but the bulk of the list should be kindred songs the listener probably doesn't already have in mind.
- For each song, write a one-line "reason" (roughly 8-18 words) in a warm, personal, handwritten-liner-notes voice, explaining specifically why THIS song fits — referencing the concrete quality (a lyric, the bassline, the tempo, the mood) that connects it to the input. Avoid generic filler like "great vibes" or "a classic."
- Write a "mixtapeName": a creative, evocative, slightly wry or poetic title, like something scrawled on a handwritten cassette label. Avoid generic titles like "Breakup Mix" or "Sad Songs."
- Write a "description": one short sentence (roughly 10-20 words) capturing the mood or story of the whole mixtape, in the same warm handwritten voice as the title — like a note scrawled under the label, not a summary of the tracklist.
- Output STRICT JSON only — no preamble, no markdown code fences, no trailing commentary, no explanation. Output must be parseable by JSON.parse() as-is.

The required JSON shape is exactly:
{
  "mixtapeName": "string",
  "description": "string",
  "songs": [
    { "title": "string", "artist": "string", "reason": "string" }
  ]
}`;

function buildUserMessage({ mode, seedSongs, vibeText }) {
  if (mode === 'seed') {
    const list = seedSongs
      .map((s, i) => `${i + 1}. "${s.title}" by ${s.artist}${s.reason ? ` — why they like it: ${s.reason}` : ''}`)
      .join('\n');
    return `Seed songs the listener loves:\n${list}\n\nBuild a 10-12 song mixtape inspired by these, weighting each pick according to what the corresponding reason emphasizes (lyrics, sound, feeling, etc). Then give the mixtape a fitting handwritten-label-style name.`;
  }

  return `Vibe / mood / scene the listener wants captured:\n"${vibeText}"\n\nBuild a 10-12 song mixtape that captures this specific emotional and sonic register — pay close attention to the exact stance and nuance described, not just the surface topic. Then give the mixtape a fitting handwritten-label-style name.`;
}

function extractJson(raw) {
  let text = raw.trim();
  // Strip markdown code fences if the model added them despite instructions.
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) {
    throw new Error('Model response did not contain JSON.');
  }
  return JSON.parse(text.slice(start, end + 1));
}

export async function generateMixtapeFromClaude(input) {
  const anthropic = getClient();

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserMessage(input) }],
  });

  const rawText = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n');

  const parsed = extractJson(rawText);

  if (!parsed.mixtapeName || !Array.isArray(parsed.songs) || parsed.songs.length === 0) {
    throw new Error('Model response was missing required fields.');
  }

  const songs = parsed.songs
    .filter((s) => s && s.title && s.artist)
    .map((s) => ({
      title: String(s.title),
      artist: String(s.artist),
      reason: String(s.reason || ''),
    }));

  return {
    mixtapeName: String(parsed.mixtapeName),
    description: String(parsed.description || ''),
    songs,
  };
}
