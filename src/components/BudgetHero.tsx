import { Pencil } from 'lucide-react';

function fmt(n: number) {
  return Math.round(Math.abs(n)).toLocaleString('en-IN');
}

interface BudgetHeroProps {
  income: number;
  spent: number;
  allocated: number;
  unassigned: number;
  onEditIncome: () => void;
}

export function BudgetHero({ income, spent, allocated, unassigned, onEditIncome }: BudgetHeroProps) {
  const envelopeRemaining = allocated - spent;
  const isNegative = envelopeRemaining < 0;

  return (
    <div className="relative overflow-hidden rounded-3xl mb-6 rise bg-gradient-to-br from-[#192853] via-[#1E3160] to-[#2A3F73]">
      <button
        onClick={onEditIncome}
        className="absolute top-5 right-5 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-cream/15 hover:bg-cream/25 backdrop-blur-sm text-cream transition-colors"
        aria-label="Edit income"
      >
        <Pencil size={15} />
      </button>

      {/* glossy illustrative accent */}
      <svg
        className="absolute -right-6 -top-10 w-64 h-64 opacity-90 pointer-events-none"
        viewBox="0 0 200 200"
        fill="none"
      >
        <defs>
          <radialGradient id="coinGloss" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFF3B8" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FFE14E" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E0B93A" stopOpacity="0.15" />
          </radialGradient>
          <radialGradient id="coinGloss2" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="110" cy="100" r="72" fill="url(#coinGloss)" />
        <circle cx="150" cy="60" r="34" fill="url(#coinGloss)" />
        <circle cx="95" cy="75" r="46" fill="url(#coinGloss2)" />
        <circle cx="145" cy="55" r="14" fill="url(#coinGloss2)" />
      </svg>

      <div className="relative px-7 py-8 sm:px-9 sm:py-9">
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-cream/70 mb-3">
          Left in your envelopes
        </p>
        <p
          className={`font-display font-semibold tracking-tight text-6xl sm:text-7xl leading-none mb-7 ${
            isNegative ? 'text-[#FFD9CE]' : 'text-cream'
          }`}
        >
          ₹{fmt(envelopeRemaining)}
          {isNegative && <span className="text-2xl font-sans font-normal ml-2 align-middle">over</span>}
        </p>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={onEditIncome}
            className="flex items-center gap-2 bg-cream/15 hover:bg-cream/25 backdrop-blur-sm rounded-full px-4 py-2 transition-colors text-left"
          >
            <span className="text-[11px] uppercase tracking-wide text-cream/70">Income</span>
            <span className="font-mono text-sm text-cream">₹{fmt(income)}</span>
          </button>
          <div className="flex items-center gap-2 bg-cream/15 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-[11px] uppercase tracking-wide text-cream/70">Spent</span>
            <span className="font-mono text-sm text-cream">₹{fmt(spent)}</span>
          </div>
          <div className="flex items-center gap-2 bg-cream/15 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-[11px] uppercase tracking-wide text-cream/70">Unassigned</span>
            <span className={`font-mono text-sm ${unassigned < 0 ? 'text-[#FFD9CE]' : 'text-cream'}`}>
              ₹{fmt(unassigned)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
