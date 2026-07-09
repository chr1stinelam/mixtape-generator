export async function generateMixtape(payload) {
  const res = await fetch('/api/mixtape', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok || !data) {
    throw new Error(data?.error || 'Something went wrong generating your mixtape.');
  }

  return data;
}

export async function enrichWithSpotify(songs) {
  try {
    const res = await fetch('/api/spotify/enrich', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ songs }),
    });
    if (!res.ok) return { songs, spotifyEnabled: false };
    const data = await res.json();
    return { songs: data.songs || songs, spotifyEnabled: Boolean(data.spotifyEnabled) };
  } catch {
    return { songs, spotifyEnabled: false };
  }
}
