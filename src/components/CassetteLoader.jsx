import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const MESSAGES = [
  'threading the tape...',
  'cueing up the first track...',
  'checking the levels...',
  'dubbing from the source...',
  'winding to the end...',
];

function Reel({ delay = 0 }) {
  return (
    <motion.div
      className="relative h-16 w-16 rounded-full border-4 border-tape-shell/70 bg-tape-reel sm:h-20 sm:w-20"
      animate={{ rotate: 360 }}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'linear', delay }}
    >
      <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tape-shell/70" />
      {[0, 60, 120].map((deg) => (
        <div
          key={deg}
          className="absolute left-1/2 top-1/2 h-6 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-tape-shell/40"
          style={{ transform: `translate(-50%, -50%) rotate(${deg}deg)` }}
        />
      ))}
    </motion.div>
  );
}

export default function CassetteLoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setMessageIndex((i) => (i + 1) % MESSAGES.length);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  const message = MESSAGES[messageIndex];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="mx-auto flex w-full max-w-md flex-col items-center"
    >
      <div className="w-full rounded-2xl border border-tape-shell/20 bg-tape-shell p-6 shadow-2xl shadow-black/50 sm:p-8">
        <div className="rounded-lg bg-tape-case p-6">
          <div className="flex items-center justify-between px-2">
            <Reel delay={0} />
            <div className="flex-1 px-3">
              <div className="h-0.5 w-full bg-tape-shell/20" />
            </div>
            <Reel delay={0.15} />
          </div>
          <div className="mt-6 flex justify-center gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                className="h-3 w-1.5 rounded-sm bg-tape-accent2"
                animate={{ scaleY: [0.3, 1, 0.3] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12 }}
              />
            ))}
          </div>
        </div>
        <p className="mt-4 text-center font-mono text-xs uppercase tracking-widest text-tape-case/60">
          ● recording
        </p>
      </div>
      <motion.p
        key={message}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-6 font-hand text-2xl text-tape-shell/70"
      >
        {message}
      </motion.p>
    </motion.div>
  );
}
