import { ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { MONTH_FORMAT } from '../types';

interface HeaderProps {
  selectedMonth: string;
  availableMonths: string[];
  onMonthChange: (m: string) => void;
  onOpenSettings: () => void;
}

function labelFor(key: string) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', MONTH_FORMAT);
}

export function Header({ selectedMonth, availableMonths, onMonthChange, onOpenSettings }: HeaderProps) {
  const idx = availableMonths.indexOf(selectedMonth);
  const canGoNewer = idx > 0;
  const canGoOlder = idx < availableMonths.length - 1;

  return (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
      <div>
        <h1 className="font-display font-semibold text-3xl text-ink tracking-tight">Envelope</h1>
        <p className="text-xs text-ink-soft font-mono tracking-wide mt-0.5">budget, by category</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 bg-paper border border-line rounded-full pl-1 pr-1 py-1">
          <button
            onClick={() => canGoOlder && onMonthChange(availableMonths[idx + 1])}
            disabled={!canGoOlder}
            className="p-1.5 rounded-full text-ink-soft hover:bg-cream-dim disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="font-mono text-xs px-2 min-w-[110px] text-center text-ink">
            {labelFor(selectedMonth)}
          </span>
          <button
            onClick={() => canGoNewer && onMonthChange(availableMonths[idx - 1])}
            disabled={!canGoNewer}
            className="p-1.5 rounded-full text-ink-soft hover:bg-cream-dim disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <button
          onClick={onOpenSettings}
          className="p-2.5 rounded-full border border-line bg-paper text-ink-soft hover:text-ink hover:bg-cream-dim transition-colors shrink-0"
          aria-label="Settings"
        >
          <Settings size={17} strokeWidth={1.75} />
        </button>
      </div>
    </header>
  );
}
