let cachedToken = null;
let tokenExpiresAt = 0;

export function isSpotifyConfigured() {
  return Boolean(process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET);
}

async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET } = process.env;
  const basic = Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64');

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!res.ok) {
    throw new Error(`Spotify token request failed: ${res.status}`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;
  return cachedToken;
}

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// Loose but conservative match: the searched title/artist must each show up
// (in either direction) in the candidate, so "Lua" doesn't match "Luau" and
// "Bright Eyes" doesn't match "Bright Eyes Coldplay Cover Band".
function isConfidentMatch(reqTitle, reqArtist, candidateTitle, candidateArtists) {
  const normReqTitle = normalize(reqTitle);
  const normReqArtist = normalize(reqArtist);
  const normCandidateTitle = normalize(candidateTitle);

  const titleMatches =
    normCandidateTitle.includes(normReqTitle) || normReqTitle.includes(normCandidateTitle);

  const artistMatches = candidateArtists.some((a) => {
    const normA = normalize(a);
    return normA.includes(normReqArtist) || normReqArtist.includes(normA);
  });

  return titleMatches && artistMatches;
}

export async function findTrack(title, artist) {
  const token = await getAccessToken();
  const query = encodeURIComponent(`track:${title} artist:${artist}`);
  const res = await fetch(`https://api.spotify.com/v1/search?q=${query}&type=track&limit=5`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) return null;

  const data = await res.json();
  const items = data.tracks?.items || [];

  const match = items.find((track) =>
    isConfidentMatch(
      title,
      artist,
      track.name,
      (track.artists || []).map((a) => a.name)
    )
  );

  if (!match) return null;

  return {
    albumArt: match.album?.images?.[1]?.url || match.album?.images?.[0]?.url || null,
    spotifyUrl: match.external_urls?.spotify || null,
    spotifyTrackId: match.id || null,
  };
}
