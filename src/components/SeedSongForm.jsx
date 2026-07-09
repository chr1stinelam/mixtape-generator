import { motion, AnimatePresence } from 'framer-motion';

const REASON_PLACEHOLDERS = [
  'the bassline hits different',
  'the lyrics about missing someone',
  'the vibe/warmth of it',
  'her voice cracking on the bridge',
  'reminds me of driving at night',
];

export default function SeedSongForm({ songs, onChange }) {
  function updateSong(index, field, value) {
    const next = songs.map((s, i) => (i === index ? { ...s, [field]: value } : s));
    onChange(next);
  }

  function addSong() {
    onChange([...songs, { title: '', artist: '', reason: '' }]);
  }

  function removeSong(index) {
    onChange(songs.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4">
      <AnimatePresence initial={false}>
        {songs.map((song, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="rounded-lg border border-tape-shell/20 bg-black/20 p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={song.title}
                  onChange={(e) => updateSong(index, 'title', e.target.value)}
                  placeholder="Song title"
                  className="rounded-md border border-tape-shell/20 bg-tape-case/60 px-3 py-2 font-mono text-sm text-tape-label placeholder:text-tape-shell/30 focus:border-tape-accent focus:outline-none"
                />
                <input
                  type="text"
                  value={song.artist}
                  onChange={(e) => updateSong(index, 'artist', e.target.value)}
                  placeholder="Artist"
                  className="rounded-md border border-tape-shell/20 bg-tape-case/60 px-3 py-2 font-mono text-sm text-tape-label placeholder:text-tape-shell/30 focus:border-tape-accent focus:outline-none"
                />
              </div>
              {songs.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSong(index)}
                  aria-label="Remove song"
                  className="mt-1 shrink-0 rounded-full px-2 py-1 font-mono text-xs text-tape-shell/40 hover:text-tape-accent"
                >
                  ✕
                </button>
              )}
            </div>
            <textarea
              value={song.reason}
              onChange={(e) => updateSong(index, 'reason', e.target.value)}
              placeholder={`Why do you like it? e.g. "${REASON_PLACEHOLDERS[index % REASON_PLACEHOLDERS.length]}"`}
              rows={2}
              className="mt-2 w-full resize-none rounded-md border border-tape-shell/20 bg-tape-case/60 px-3 py-2 font-mono text-sm text-tape-label placeholder:text-tape-shell/30 focus:border-tape-accent focus:outline-none"
            />
          </motion.div>
        ))}
      </AnimatePresence>

      <button
        type="button"
        onClick={addSong}
        className="w-full rounded-md border border-dashed border-tape-shell/30 py-2 font-mono text-sm text-tape-shell/60 transition-colors hover:border-tape-accent hover:text-tape-accent"
      >
        + add another track
      </button>
    </div>
  );
}
