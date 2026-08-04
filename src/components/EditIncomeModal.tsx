import { useState } from 'react';
import { Modal } from './Modal';

interface EditIncomeModalProps {
  income: number;
  onClose: () => void;
  onSave: (income: number) => void;
}

export function EditIncomeModal({ income, onClose, onSave }: EditIncomeModalProps) {
  const [value, setValue] = useState(String(income));
  const num = parseFloat(value) || 0;

  return (
    <Modal title="Monthly income" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (num > 0) onSave(num);
        }}
      >
        <div className="flex items-center gap-2 bg-cream border border-line rounded-xl px-4 py-3.5 mb-6 focus-within:border-ember transition-colors">
          <span className="font-mono text-xl text-ink-soft">₹</span>
          <input
            autoFocus
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/[^0-9.]/g, ''))}
            className="flex-1 bg-transparent outline-none font-mono text-xl text-ink"
          />
        </div>
        <button
          type="submit"
          disabled={num <= 0}
          className="w-full bg-ember text-ink font-medium rounded-xl py-3 hover:bg-ember-deep hover:text-ink transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Save income
        </button>
      </form>
    </Modal>
  );
}
