import { ICON_GROUPS, getIcon } from '../lib/icons';
import { ICON_ACCENT } from '../lib/colors';

interface IconPickerProps {
  value: string;
  onChange: (icon: string) => void;
  accentColor?: string;
}

export function IconPicker({ value, onChange, accentColor }: IconPickerProps) {
  return (
    <div className="max-h-56 overflow-y-auto -mr-2 pr-2 space-y-3">
      {ICON_GROUPS.map((g) => (
        <div key={g.label}>
          <p className="text-[11px] uppercase tracking-wider text-ink-soft/70 mb-1.5">{g.label}</p>
          <div className="flex flex-wrap gap-2">
            {g.icons.map((key) => {
              const Icon = getIcon(key);
              const active = value === key;
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => onChange(key)}
                  className={`w-10 h-10 flex items-center justify-center rounded-xl border transition-colors ${
                    active ? 'border-ember bg-ember-soft' : 'border-line hover:bg-cream-dim'
                  }`}
                >
                  <Icon size={17} strokeWidth={1.75} color={active ? accentColor ?? ICON_ACCENT : ICON_ACCENT} />
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
