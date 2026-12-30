import { useState } from 'react';
import { GripVertical, Trash2, Pencil, Check } from 'lucide-react';
import type { Category } from '../types';
import { IconPicker } from './IconPicker';
import { getIcon } from '../lib/icons';
import { ICON_ACCENT } from '../lib/colors';

function fmt(n: number) {
  return Math.round(Math.abs(n)).toLocaleString('en-IN');
}

interface CategoryCardProps {
  category: Category;
  spent: number;
  paymentCount: number; // payments in every month, because deleting the envelope deletes them all
  onOpen: () => void;
  onUpdate: (patch: Partial<Pick<Category, 'name' | 'allocated' | 'icon'>>) => void;
  onDelete: () => void;
  dragProps: {
    onGripPointerDown: (e: React.PointerEvent) => void;
    isDragging: boolean;
    isDragOver: boolean;
  };
}

export function CategoryCard({ category, spent, paymentCount, onOpen, onUpdate, onDelete, dragProps }: CategoryCardProps) {
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [nameDraft, setNameDraft] = useState(category.name);
  const [amountDraft, setAmountDraft] = useState(String(category.allocated));

  const Icon = getIcon(category.icon);
  const remaining = category.allocated - spent;
  const pct = category.allocated > 0 ? Math.min(150, (spent / category.allocated) * 100) : 0;
  const isOver = Math.round(remaining) < 0; // rounded like the amount shown, so it never reads "₹0 over"
  const isClose = !isOver && category.allocated > 0 && spent / category.allocated >= 0.75;
  const barColor = isOver ? 'bg-danger' : isClose ? 'bg-ember-deep' : 'bg-blush';

  const commitEdits = () => {
    const trimmedName = nameDraft.trim();
    const num = parseFloat(amountDraft);
    const patch: Partial<Pick<Category, 'name' | 'allocated'>> = {};
    if (trimmedName && trimmedName !== category.name) patch.name = trimmedName;
    if (num > 0 && num !== category.allocated) patch.allocated = num;
    if (Object.keys(patch).length) onUpdate(patch);
    else {
      setNameDraft(category.name);
      setAmountDraft(String(category.allocated));
    }
    setEditMode(false);
    setShowIconPicker(false);
  };

  return (
    <div
      data-category-id={category.id}
      className={`group relative sheet rounded-2xl p-5 transition-all hover:shadow-[0_8px_24px_-8px_rgba(25,40,83,0.15)] ${
        dragProps.isDragging ? 'opacity-40' : ''
      } ${dragProps.isDragOver ? 'ring-2 ring-ember ring-offset-2 ring-offset-cream' : ''}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setShowIconPicker((v) => !v);
            }}
            className={`w-8 h-8 flex items-center justify-center rounded-lg shrink-0 transition-all ${
              editMode ? 'ring-2 ring-ember bg-ember-soft' : 'hover:bg-cream-dim'
            }`}
            aria-label="Change icon"
          >
            <Icon size={16} strokeWidth={1.75} color={ICON_ACCENT} />
          </button>
          {editMode ? (
            <input
              autoFocus
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitEdits();
                if (e.key === 'Escape') {
                  setNameDraft(category.name);
                  setEditMode(false);
                }
              }}
              className="font-medium text-ink bg-cream-dim rounded px-1.5 py-0.5 outline-none border border-ember-deep/50 min-w-0 w-full"
            />
          ) : (
            <h3 className="font-medium text-ink truncate">{category.name}</h3>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setConfirmDelete(false);
              if (editMode) commitEdits();
              else setEditMode(true);
            }}
            className="text-ink-soft hover:text-ink p-1 rounded-md hover:bg-cream-dim transition-all"
            aria-label={editMode ? 'Save changes' : 'Edit envelope'}
          >
            {editMode ? <Check size={14} /> : <Pencil size={13} />}
          </button>
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setNameDraft(category.name);
              setAmountDraft(String(category.allocated));
              setEditMode(false);
              setShowIconPicker(false);
              setConfirmDelete(true);
            }}
            className="text-ink-soft hover:text-danger p-1 rounded-md hover:bg-danger-soft transition-all"
            aria-label="Delete envelope"
          >
            <Trash2 size={13} />
          </button>
          <span
            onPointerDown={dragProps.onGripPointerDown}
            style={{ touchAction: 'none' }}
            className="cursor-grab active:cursor-grabbing text-ink-soft/70 hover:text-ink-soft p-1"
            aria-label="Drag to reorder"
          >
            <GripVertical size={15} />
          </span>
        </div>

        {showIconPicker && (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className="absolute left-4 top-11 z-10 bg-paper border border-line rounded-xl shadow-lg p-3 w-64 fade-scale"
          >
            <IconPicker
              value={category.icon}
              accentColor={ICON_ACCENT}
              onChange={(icon) => {
                onUpdate({ icon });
                setShowIconPicker(false);
              }}
            />
          </div>
        )}
      </div>

      {confirmDelete ? (
        <div>
          <p className="text-sm text-ink mb-3 break-words">
            Delete {category.name}
            {paymentCount > 0 &&
              ` and ${paymentCount === 1 ? 'its 1 payment' : `all ${paymentCount} of its payments, in every month`}`}
            ? This can't be undone.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onDelete}
              className="min-h-11 text-sm bg-danger-soft text-danger-deep px-4 rounded-lg hover:bg-danger hover:text-cream transition-colors"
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
      ) : (
        <div onClick={!editMode ? onOpen : undefined} className={!editMode ? 'cursor-pointer' : ''}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-3">
            <span
              className={`font-display font-semibold text-3xl tracking-tight whitespace-nowrap ${
                isOver ? 'text-danger-deep' : 'text-ink'
              }`}
            >
              ₹{fmt(remaining)} <span className="text-xl">{isOver ? 'over' : 'left'}</span>
            </span>
            {editMode ? (
              <span
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 font-mono text-xs text-ink-soft"
              >
                of ₹
                <input
                  inputMode="decimal"
                  value={amountDraft}
                  onChange={(e) => setAmountDraft(e.target.value.replace(/[^0-9.]/g, ''))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdits();
                    if (e.key === 'Escape') {
                      setAmountDraft(String(category.allocated));
                      setEditMode(false);
                    }
                  }}
                  className="w-16 bg-cream-dim border border-ember-deep/50 rounded px-1 outline-none font-mono text-ink"
                />
              </span>
            ) : (
              <span className="font-mono text-xs text-ink-soft whitespace-nowrap">of ₹{fmt(category.allocated)}</span>
            )}
          </div>

          <div className="h-1.5 w-full bg-cream-dim rounded-full overflow-hidden mb-3">
            <div
              className={`h-full rounded-full ${barColor} transition-all duration-500`}
              style={{ width: `${Math.min(100, pct)}%` }}
            />
          </div>

          <p className="text-xs font-mono text-ink-soft">₹{fmt(spent)} spent</p>
        </div>
      )}
    </div>
  );
}
