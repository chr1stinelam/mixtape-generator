import { useState } from 'react';
import { motion } from 'framer-motion';
import ModeToggle from './ModeToggle.jsx';
import SeedSongForm from './SeedSongForm.jsx';
import VibeForm from './VibeForm.jsx';
import PastMixtapes from './PastMixtapes.jsx';

export default function InputScreen({ onSubmit, error, pastMixtapes, onSelectPast, onDeletePast }) {
  const [mode, setMode] = useState('seed');
  const [songs, setSongs] = useState([{ title: '', artist: '', reason: '' }]);
  const [vibeText, setVibeText] = useState('');

  const seedValid = songs.some((s) => s.title.trim() && s.artist.trim());
  const vibeValid = vibeText.trim().length > 0;
  const canSubmit = mode === 'seed' ? seedValid : vibeValid;

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    if (mode === 'seed') {
      const cleanSongs = songs
        .filter((s) => s.title.trim() && s.artist.trim())
        .map((s) => ({ title: s.title.trim(), artist: s.artist.trim(), reason: s.reason.trim() }));
      onSubmit({ mode: 'seed', seedSongs: cleanSongs });
    } else {
      onSubmit({ mode: 'vibe', vibeText: vibeText.trim() });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="mx-auto w-full max-w-2xl"
    >
      <div className="mb-8 text-center">
        <h1 className="font-marker text-4xl text-tape-label sm:text-5xl">Mixtape Generator</h1>
        <p className="mt-3 font-mono text-sm text-tape-shell/50">
          Feed it a few songs and why you love them, or just describe the vibe.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-tape-shell/15 bg-tape-case/40 p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8"
      >
        <div className="mb-6 flex justify-center">
          <ModeToggle mode={mode} onChange={setMode} />
        </div>

        {mode === 'seed' ? (
          <SeedSongForm songs={songs} onChange={setSongs} />
        ) : (
          <VibeForm value={vibeText} onChange={setVibeText} />
        )}

        {error && (
          <p className="mt-4 rounded-md border border-tape-accent/40 bg-tape-accent/10 px-3 py-2 font-mono text-sm text-tape-accent">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-6 w-full rounded-md bg-tape-accent py-3 font-mono text-sm font-bold uppercase tracking-widest text-tape-label transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
        >
          Press Record ▶
        </button>
      </form>

      <PastMixtapes mixtapes={pastMixtapes} onSelect={onSelectPast} onDelete={onDeletePast} />
    </motion.div>
  );
}
