import { Router } from 'express';
import { generateMixtapeFromClaude } from '../lib/anthropic.js';

const router = Router();

router.post('/', async (req, res) => {
  const { mode, seedSongs, vibeText } = req.body || {};

  if (mode !== 'seed' && mode !== 'vibe') {
    return res.status(400).json({ error: 'mode must be "seed" or "vibe".' });
  }

  if (mode === 'seed') {
    if (!Array.isArray(seedSongs) || seedSongs.length === 0) {
      return res.status(400).json({ error: 'seedSongs must be a non-empty array.' });
    }
    const valid = seedSongs.every(
      (s) => s && typeof s.title === 'string' && s.title.trim() && typeof s.artist === 'string' && s.artist.trim()
    );
    if (!valid) {
      return res.status(400).json({ error: 'Each seed song needs a title and artist.' });
    }
  } else {
    if (typeof vibeText !== 'string' || !vibeText.trim()) {
      return res.status(400).json({ error: 'vibeText must be a non-empty string.' });
    }
  }

  try {
    const mixtape = await generateMixtapeFromClaude({ mode, seedSongs, vibeText });
    res.json(mixtape);
  } catch (err) {
    console.error('Mixtape generation failed:', err);
    res.status(502).json({ error: 'Failed to generate a mixtape. Please try again.' });
  }
});

export default router;
