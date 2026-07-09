import { Router } from 'express';
import { isSpotifyConfigured, findTrack } from '../lib/spotify.js';

const router = Router();

router.post('/enrich', async (req, res) => {
  const { songs } = req.body || {};

  if (!Array.isArray(songs)) {
    return res.status(400).json({ error: 'songs must be an array.' });
  }

  if (!isSpotifyConfigured()) {
    return res.json({ songs, spotifyEnabled: false });
  }

  try {
    const enriched = await Promise.all(
      songs.map(async (song) => {
        try {
          const match = await findTrack(song.title, song.artist);
          return match ? { ...song, ...match } : song;
        } catch {
          return song;
        }
      })
    );
    res.json({ songs: enriched, spotifyEnabled: true });
  } catch (err) {
    console.error('Spotify enrichment failed:', err);
    res.json({ songs, spotifyEnabled: true });
  }
});

export default router;
