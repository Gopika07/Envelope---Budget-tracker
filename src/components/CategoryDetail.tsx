import { useState } from 'react';
import { Modal } from './Modal';
import { Trash2, Plus, Pencil, Check } from 'lucide-react';
import type { Category, Transaction } from '../types';
import { getIcon } from '../lib/icons';
import { ICON_ACCENT } from '../lib/colors';

function fmt(n: number) {
  return Math.round(Math.abs(n)).toLocaleString('en-IN');
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

interface TransactionRowProps {
  t: Transaction;
  onUpdate: (patch: Partial<Pick<Transaction, 'amount' | 'note' | 'date'>>) => void;
  onDelete: () => void;
}

function TransactionRow({ t, onUpdate, onDelete }: TransactionRowProps) {
  const [editMode, setEditMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [noteDraft, setNoteDraft] = useState(t.note);
  const [amountDraft, setAmountDraft] = useState(String(t.amount));
  const [dateDraft, setDateDraft] = useState(t.date.slice(0, 10));

  // Start from the payment as it is now, in case it changed since this row first appeared.
  const startEdit = () => {
    setNoteDraft(t.note);
    setAmountDraft(String(t.amount));
    setDateDraft(t.date.slice(0, 10));
    setEditMode(true);
  };

  const commit = () => {
    const trimmedNote = noteDraft.trim();
    const num = parseFloat(amountDraft);
    const patch: Partial<Pick<Transaction, 'amount' | 'note' | 'date'>> = {};
    if (trimmedNote !== t.note) patch.note = trimmedNote;
    if (num > 0 && num !== t.amount) patch.amount = num;
    if (dateDraft !== t.date.slice(0, 10)) patch.date = dateDraft;
    if (Object.keys(patch).length) onUpdate(patch);
    setEditMode(false);
  };

  if (editMode) {
    return (
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 py-2.5 px-3 rounded-lg bg-cream-dim">
        <input
          autoFocus
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          placeholder="Note"
          className="w-full sm:w-auto sm:flex-1 min-w-0 text-sm text-ink bg-paper border border-line rounded px-2 py-1 outline-none focus:border-ember"
        />
        <input
          type="date"
          value={dateDraft}
          onChange={(e) => setDateDraft(e.target.value)}
          className="text-xs text-ink-soft font-mono bg-paper border border-line rounded px-1.5 py-1 outline-none focus:border-ember shrink-0"
        />
        <input
          inputMode="decimal"
          value={amountDraft}
          onChange={(e) => setAmountDraft(e.target.value.replace(/[^0-9.]/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
          className="flex-1 min-w-0 sm:flex-none sm:w-16 font-mono text-sm text-ink bg-paper border border-line rounded px-1.5 py-1 outline-none focus:border-ember text-right"
        />
        <button
          onClick={commit}
          className="w-11 h-11 flex items-center justify-center text-blush hover:bg-blush-soft rounded-md transition-colors shrink-0"
          aria-label="Save"
        >
          <Check size={14} />
        </button>
      </div>
    );
  }

  if (confirmDelete) {
    return (
      <div className="py-2.5 px-3 rounded-lg bg-cream-dim">
        <p className="text-sm text-ink mb-2 break-words">
          Delete {t.note || 'Untitled'} (₹{fmt(t.amount)})? This can't be undone.
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onDelete}
            className="min-h-11 text-sm bg-danger-soft text-danger px-4 rounded-lg hover:bg-danger hover:text-cream transition-colors"
          >
            Yes, delete
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => setConfirmDelete(false)}
            className="min-h-11 text-sm text-ink-soft hover:text-ink px-3"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between py-1 pl-3 rounded-lg hover:bg-cream-dim transition-colors">
      <div className="min-w-0 flex-1">
        <p className="text-sm text-ink truncate">{t.note || 'Untitled'}</p>
        <p className="text-xs text-ink-soft font-mono">
          {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </p>
      </div>
      <div className="flex items-center shrink-0 ml-2">
        <span className="font-mono text-sm text-ink mr-1">₹{fmt(t.amount)}</span>
        <button
          onClick={startEdit}
          className="w-11 h-11 flex items-center justify-center text-ink-soft/50 hover:text-ink rounded-md hover:bg-cream-dim transition-all"
          aria-label="Edit transaction"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={() => setConfirmDelete(true)}
          className="w-11 h-11 flex items-center justify-center text-ink-soft/50 hover:text-danger rounded-md hover:bg-danger-soft transition-all"
          aria-label="Delete transaction"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

interface CategoryDetailProps {
  category: Category;
  transactions: Transaction[];
  spent: number;
  onClose: () => void;
  onAddTransaction: (amount: number, note: string, date: string) => void;
  onUpdateTransaction: (id: string, patch: Partial<Pick<Transaction, 'amount' | 'note' | 'date'>>) => void;
  onDeleteTransaction: (id: string) => void;
}

export function CategoryDetail({
  category,
  transactions,
  spent,
  onClose,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
}: CategoryDetailProps) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayISO());
  const [showSuggestions, setShowSuggestions] = useState(false);

  const num = parseFloat(amount) || 0;
  const remaining = category.allocated - spent;
  const Icon = getIcon(category.icon);

  const trimmedNote = note.trim();
  const matchingTx = trimmedNote
    ? transactions.find((t) => t.note.trim().toLowerCase() === trimmedNote.toLowerCase())
    : undefined;

  const suggestions = trimmedNote
    ? transactions
        .filter((t) => t.note.trim().toLowerCase().includes(trimmedNote.toLowerCase()))
        .filter((t) => t.note.trim().toLowerCase() !== trimmedNote.toLowerCase())
        .slice(0, 4)
    : [];

  const addAsNew = () => {
    if (num <= 0) return;
    onAddTransaction(num, note, date);
    setAmount('');
    setNote('');
  };

  const addToExisting = () => {
    if (num <= 0 || !matchingTx) return;
    onUpdateTransaction(matchingTx.id, { amount: matchingTx.amount + num, date });
    setAmount('');
    setNote('');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchingTx) addToExisting();
    else addAsNew();
  };

  return (
    <Modal
      title={
        <span className="inline-flex items-center gap-2">
          <Icon size={20} color={ICON_ACCENT} /> {category.name}
        </span>
      }
      onClose={onClose}
      width="max-w-lg"
    >
      <div className="flex items-baseline justify-between mb-5 pb-5 border-b border-line">
        <div>
          <p className="text-xs text-ink-soft mb-1">Spent this month</p>
          <p className="font-mono text-xl text-ink">₹{fmt(spent)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-soft mb-1">{remaining < 0 ? 'Over by' : 'Remaining'}</p>
          <p className={`font-mono text-xl ${remaining < 0 ? 'text-danger' : 'text-blush'}`}>
            ₹{fmt(remaining)}
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mb-6">
        <div className="flex gap-2 mb-2">
          <div className="flex items-center gap-1.5 bg-cream border border-line rounded-xl px-3 py-2.5 w-32 focus-within:border-ember transition-colors">
            <span className="font-mono text-sm text-ink-soft">₹</span>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
              placeholder="0"
              className="w-full bg-transparent outline-none font-mono text-sm text-ink placeholder:text-ink-soft/40"
            />
          </div>
          <div className="flex-1 relative">
            <input
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
              placeholder="What was it for?"
              className="w-full bg-cream border border-line rounded-xl px-3 py-2.5 outline-none focus:border-ember transition-colors text-sm text-ink placeholder:text-ink-soft/40"
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 z-20 bg-paper border border-line rounded-xl shadow-lg overflow-hidden fade-scale">
                {suggestions.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setNote(t.note);
                      setShowSuggestions(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-cream-dim transition-colors text-left"
                  >
                    <span className="text-ink truncate">{t.note}</span>
                    <span className="font-mono text-xs text-ink-soft shrink-0 ml-2">₹{fmt(t.amount)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        {matchingTx && num > 0 && (
          <p className="text-xs text-ink-soft mb-2">
            "{matchingTx.note}" already has a transaction this month (₹{fmt(matchingTx.amount)}).
          </p>
        )}

        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-cream border border-line rounded-xl px-3 py-2 outline-none focus:border-ember transition-colors text-xs text-ink-soft font-mono"
          />
          <button
            type="submit"
            disabled={num <= 0}
            className="flex-1 flex items-center justify-center gap-1.5 bg-ember text-ink text-sm font-medium rounded-xl py-2 hover:bg-ember-deep hover:text-ink transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={15} />
            {matchingTx && num > 0 ? `Add to existing → ₹${fmt(matchingTx.amount + num)}` : 'Add spend'}
          </button>
        </div>

        {matchingTx && num > 0 && (
          <button
            type="button"
            onClick={addAsNew}
            className="mt-2 text-xs text-ink-soft hover:text-ink underline"
          >
            Or add as a separate transaction instead
          </button>
        )}
      </form>

      <p className="text-xs uppercase tracking-wider text-ink-soft/70 mb-2">
        {transactions.length === 0 ? 'No transactions yet' : `${transactions.length} transaction${transactions.length > 1 ? 's' : ''}`}
      </p>
      <div className="max-h-64 overflow-y-auto -mr-2 pr-2 space-y-1">
        {transactions.map((t) => (
          <TransactionRow
            key={t.id}
            t={t}
            onUpdate={(patch) => onUpdateTransaction(t.id, patch)}
            onDelete={() => onDeleteTransaction(t.id)}
          />
        ))}
      </div>
    </Modal>
  );
}
