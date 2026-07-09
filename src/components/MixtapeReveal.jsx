import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MixtapeReveal({ mixtape, onReset }) {
  const { mixtapeName, description, songs, spotifyEnabled } = mixtape;
  const [expandedIndex, setExpandedIndex] = useState(null);

  useEffect(() => {
    setExpandedIndex(null);
  }, [mixtape.id]);

  function togglePreview(i) {
    setExpandedIndex((current) => (current === i ? null : i));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mx-auto w-full max-w-2xl"
    >
      <motion.div
        initial={{ rotateX: -8, opacity: 0 }}
        animate={{ rotateX: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="overflow-hidden rounded-2xl border border-tape-shell/20 bg-tape-label shadow-2xl shadow-black/50"
      >
        <div className="border-b-2 border-dashed border-tape-case/20 bg-tape-shell px-6 py-6 sm:px-10 sm:py-8">
          <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-tape-case/40">
            side a / side b
          </p>
          <h1 className="mt-2 font-hand text-4xl leading-tight text-tape-case sm:text-5xl">
            {mixtapeName}
          </h1>
          {description && (
            <p className="mt-2 font-mono text-xs text-tape-case/60">{description}</p>
          )}
        </div>

        <ol className="divide-y divide-tape-case/10 px-6 py-4 sm:px-10">
          {songs.map((song, i) => {
            const isExpanded = expandedIndex === i;
            return (
              <motion.li
                key={`${song.title}-${i}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 * i, duration: 0.3 }}
                className="flex items-start gap-4 py-4"
              >
                {song.albumArt ? (
                  <img
                    src={song.albumArt}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-sm object-cover shadow-md shadow-black/30"
                  />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-sm bg-tape-case/10 font-mono text-lg text-tape-case/40">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <span className="font-mono text-xs text-tape-case/40">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {song.spotifyUrl ? (
                        <a
                          href={song.spotifyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-lg font-bold text-tape-case hover:text-tape-accent hover:underline"
                        >
                          {song.title}
                        </a>
                      ) : (
                        <span className="font-mono text-lg font-bold text-tape-case">
                          {song.title}
                        </span>
                      )}
                    </div>

                    {spotifyEnabled &&
                      (song.spotifyTrackId ? (
                        <button
                          type="button"
                          onClick={() => togglePreview(i)}
                          aria-label={isExpanded ? 'Close preview' : 'Play preview'}
                          aria-expanded={isExpanded}
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isExpanded
                              ? 'border-tape-accent bg-tape-accent text-tape-label'
                              : 'border-tape-case/30 text-tape-case/60 hover:border-tape-accent hover:text-tape-accent'
                          }`}
                        >
                          <span className="text-xs leading-none">{isExpanded ? '✕' : '▶'}</span>
                        </button>
                      ) : (
                        <span className="shrink-0 pt-1 font-mono text-[9px] uppercase tracking-wide text-tape-case/25">
                          not available to preview
                        </span>
                      ))}
                  </div>
                  <p className="font-mono text-xs text-tape-case/50">{song.artist}</p>
                  {song.reason && (
                    <p className="mt-1 font-hand text-base leading-snug text-tape-accent/90">
                      {song.reason}
                    </p>
                  )}

                  <AnimatePresence initial={false}>
                    {isExpanded && song.spotifyTrackId && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 80 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className="mt-3 overflow-hidden rounded-md"
                      >
                        <iframe
                          src={`https://open.spotify.com/embed/track/${song.spotifyTrackId}`}
                          width="100%"
                          height="80"
                          frameBorder="0"
                          allow="encrypted-media"
                          loading="lazy"
                          title={`Spotify preview: ${song.title} by ${song.artist}`}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </motion.div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={onReset}
          className="rounded-md border border-tape-shell/30 px-6 py-3 font-mono text-sm uppercase tracking-widest text-tape-shell/70 transition-colors hover:border-tape-accent hover:text-tape-accent"
        >
          ⏏ flip the tape / make another
        </button>
      </div>
    </motion.div>
  );
}
