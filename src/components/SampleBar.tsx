interface SampleBarProps {
  onStartOwn: () => void;
}

export function SampleBar({ onStartOwn }: SampleBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-ember-soft border border-line rounded-2xl px-4 py-3 mb-6">
      <p className="text-sm text-ink">
        These are sample payments. You can change anything, and none of it is saved.
      </p>
      <button
        type="button"
        onClick={onStartOwn}
        className="text-sm font-medium bg-ink text-cream rounded-full px-4 py-2 hover:bg-[#243562] transition-colors"
      >
        Start my own
      </button>
    </div>
  );
}
