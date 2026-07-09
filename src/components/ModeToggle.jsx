import { motion } from 'framer-motion';

export default function ModeToggle({ mode, onChange }) {
  return (
    <div className="relative flex rounded-full border-2 border-tape-shell/30 bg-black/30 p-1 font-mono text-sm">
      <motion.div
        className="absolute inset-y-1 w-1/2 rounded-full bg-tape-accent"
        animate={{ x: mode === 'seed' ? 0 : '100%' }}
        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
      />
      <button
        type="button"
        onClick={() => onChange('seed')}
        className={`relative z-10 w-40 rounded-full px-4 py-2 transition-colors ${
          mode === 'seed' ? 'text-tape-label' : 'text-tape-shell/60'
        }`}
      >
        Side A · Seed Songs
      </button>
      <button
        type="button"
        onClick={() => onChange('vibe')}
        className={`relative z-10 w-40 rounded-full px-4 py-2 transition-colors ${
          mode === 'vibe' ? 'text-tape-label' : 'text-tape-shell/60'
        }`}
      >
        Side B · Vibe
      </button>
    </div>
  );
}
