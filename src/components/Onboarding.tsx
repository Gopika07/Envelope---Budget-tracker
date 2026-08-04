import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface OnboardingProps {
  onSubmit: (income: number) => void;
}

export function Onboarding({ onSubmit }: OnboardingProps) {
  const [value, setValue] = useState('');
  const num = parseFloat(value) || 0;

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md rise">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-ember-deep mb-3">Welcome</p>
        <h1 className="font-display font-semibold tracking-tight text-5xl leading-[1.1] text-ink mb-4">
          What comes in,<br />before it goes out.
        </h1>
        <p className="text-ink-soft mb-8 leading-relaxed">
          Start with your income for the month. You'll split it into envelopes next,
          groceries, rent, whatever matters to you, and every rupee gets a home.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (num > 0) onSubmit(num);
          }}
        >
          <label className="block text-sm text-ink-soft mb-2">Monthly income</label>
          <div className="flex items-center gap-2 bg-paper border border-line rounded-xl px-4 py-3.5 mb-6 focus-within:border-ember transition-colors">
            <span className="font-mono text-xl text-ink-soft">₹</span>
            <input
              autoFocus
              inputMode="decimal"
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/[^0-9.]/g, ''))}
              placeholder="0"
              className="flex-1 bg-transparent outline-none font-mono text-xl text-ink placeholder:text-ink-soft/40"
            />
          </div>
          <button
            type="submit"
            disabled={num <= 0}
            className="w-full flex items-center justify-center gap-2 bg-ember text-ink font-medium rounded-xl py-3.5 hover:bg-ember-deep hover:text-ink transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Start budgeting
            <ArrowRight size={18} strokeWidth={2} />
          </button>
        </form>
      </div>
    </div>
  );
}
