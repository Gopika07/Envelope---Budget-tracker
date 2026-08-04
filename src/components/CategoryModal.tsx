import { useState } from 'react';
import { Modal } from './Modal';
import { IconPicker } from './IconPicker';
import { DEFAULT_ICON } from '../lib/icons';
import type { Category } from '../types';

interface CategoryModalProps {
  onClose: () => void;
  onSave: (name: string, allocated: number, icon: string) => void;
  existing?: Category;
  unassigned: number;
}

export function CategoryModal({ onClose, onSave, existing, unassigned }: CategoryModalProps) {
  const [name, setName] = useState(existing?.name ?? '');
  const [amount, setAmount] = useState(existing ? String(existing.allocated) : '');
  const [icon, setIcon] = useState(existing?.icon ?? DEFAULT_ICON);

  const num = parseFloat(amount) || 0;
  const suggestedMax = existing ? unassigned + existing.allocated : unassigned;

  return (
    <Modal title={existing ? 'Edit category' : 'New category'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || num <= 0) return;
          onSave(name.trim(), num, icon);
        }}
      >
        <label className="block text-sm text-ink-soft mb-2">Icon</label>
        <div className="mb-5">
          <IconPicker value={icon} onChange={setIcon} />
        </div>

        <label className="block text-sm text-ink-soft mb-2">Name</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Groceries"
          className="w-full bg-cream border border-line rounded-xl px-4 py-3 mb-5 outline-none focus:border-ember transition-colors text-ink placeholder:text-ink-soft/40"
        />

        <label className="block text-sm text-ink-soft mb-2">Monthly allocation</label>
        <div className="flex items-center gap-2 bg-cream border border-line rounded-xl px-4 py-3 mb-2 focus-within:border-ember transition-colors">
          <span className="font-mono text-ink-soft">₹</span>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
            placeholder="0"
            className="flex-1 bg-transparent outline-none font-mono text-ink placeholder:text-ink-soft/40"
          />
        </div>
        <p className="text-xs text-ink-soft mb-6">
          ₹{Math.round(suggestedMax).toLocaleString('en-IN')} unassigned right now
        </p>

        <button
          type="submit"
          disabled={!name.trim() || num <= 0}
          className="w-full bg-ember text-ink font-medium rounded-xl py-3 hover:bg-ember-deep hover:text-ink transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {existing ? 'Save changes' : 'Add category'}
        </button>
      </form>
    </Modal>
  );
}
