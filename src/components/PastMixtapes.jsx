import { motion } from 'framer-motion';

const SPINE_COLORS = [
  { bg: '#2b2320', text: '#f4ecd8' }, // case black
  { bg: '#c1502e', text: '#f4ecd8' }, // accent red-orange
  { bg: '#6b7a45', text: '#f4ecd8' }, // olive
  { bg: '#3f3d63', text: '#f4ecd8' }, // navy
  { bg: '#a97d43', text: '#2b2320' }, // mustard/brown
  { bg: '#e8dcc4', text: '#2b2320' }, // cream
];

function colorFor(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 1000;
  }
  return SPINE_COLORS[hash % SPINE_COLORS.length];
}

export default function PastMixtapes({ mixtapes, onSelect, onDelete }) {
  if (!mixtapes || mixtapes.length === 0) return null;

  return (
    <div className="mt-10">
      <h2 className="mb-4 font-mono text-xs uppercase tracking-widest text-tape-shell/40">
        From the shoebox
      </h2>
      <div className="flex items-end gap-[3px] overflow-x-auto rounded-md border border-tape-shell/10 bg-black/30 px-3 pb-4 pt-5">
        {mixtapes.map((m) => {
          const { bg, text } = colorFor(m.id);
          return (
            <motion.div
              key={m.id}
              whileHover={{ y: -16, scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 350, damping: 22 }}
              style={{ backgroundColor: bg }}
              className="group relative flex h-44 w-12 shrink-0 cursor-pointer flex-col items-center justify-center rounded-[3px] border border-black/40 shadow-md shadow-black/50"
              onClick={() => onSelect(m)}
              title={new Date(m.createdAt).toLocaleString()}
            >
              <div className="absolute inset-x-1 top-1.5 h-px bg-black/10" />
              <div className="absolute inset-x-1 bottom-1.5 h-px bg-black/10" />
              <span
                className="max-h-full px-1 py-4 text-center font-mono text-[10px] font-bold uppercase tracking-wide"
                style={{
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                  color: text,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {m.mixtapeName}
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(m.id);
                }}
                aria-label="Delete mixtape"
                className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-tape-shell/40 bg-tape-case text-[8px] text-tape-shell opacity-0 shadow transition-opacity group-hover:opacity-100"
              >
                ✕
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
