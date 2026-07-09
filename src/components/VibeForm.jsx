export default function VibeForm({ value, onChange }) {
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        placeholder={`Describe the mood, the scene, the feeling. Be specific — "breakup songs about hating my ex" and "breakup songs where I still love them" should sound nothing alike.`}
        className="w-full resize-none rounded-md border border-tape-shell/20 bg-tape-case/60 px-4 py-3 font-mono text-sm text-tape-label placeholder:text-tape-shell/30 focus:border-tape-accent focus:outline-none"
      />
      <p className="mt-2 font-mono text-xs text-tape-shell/40">
        A lyric, a scene, a feeling you can't quite name — all fair game.
      </p>
    </div>
  );
}
