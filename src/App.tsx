import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { useBudget } from './hooks/useBudget';
import { Onboarding } from './components/Onboarding';
import { SampleBar } from './components/SampleBar';
import { Header } from './components/Header';
import { BudgetHero } from './components/BudgetHero';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { CategoryCard } from './components/CategoryCard';
import { CategoryModal } from './components/CategoryModal';
import { CategoryDetail } from './components/CategoryDetail';
import { EditIncomeModal } from './components/EditIncomeModal';
import { SettingsModal } from './components/SettingsModal';
import { clearState } from './lib/storage';

export default function App() {
  const budget = useBudget();
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showEditIncome, setShowEditIncome] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const draggedIdRef = useRef<string | null>(null);

  const findCategoryIdAt = (x: number, y: number): string | null => {
    const el = document.elementFromPoint(x, y);
    const cardEl = el?.closest('[data-category-id]');
    return cardEl?.getAttribute('data-category-id') ?? null;
  };

  const startReorder = (categoryId: string) => (e: React.PointerEvent) => {
    e.preventDefault();
    draggedIdRef.current = categoryId;
    setDraggedId(categoryId);
    document.body.style.userSelect = 'none';

    const handleMove = (ev: PointerEvent) => {
      const overId = findCategoryIdAt(ev.clientX, ev.clientY);
      setDragOverId(overId && overId !== draggedIdRef.current ? overId : null);
    };

    const handleUp = (ev: PointerEvent) => {
      const overId = findCategoryIdAt(ev.clientX, ev.clientY);
      if (draggedIdRef.current && overId && overId !== draggedIdRef.current) {
        budget.reorderCategories(draggedIdRef.current, overId);
      }
      draggedIdRef.current = null;
      setDraggedId(null);
      setDragOverId(null);
      document.body.style.userSelect = '';
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  if (!budget.isSample && budget.state.income === 0 && budget.state.categories.length === 0) {
    return <Onboarding onSubmit={budget.setIncome} onTrySample={budget.startSample} />;
  }

  const leaveSample = () => {
    setShowSettings(false);
    setOpenCategoryId(null);
    budget.endSample();
  };

  const openCategory = budget.state.categories.find((c) => c.id === openCategoryId) ?? null;

  return (
    <div className="min-h-screen px-6 py-10 sm:px-10 lg:px-16">
      <div className="max-w-5xl mx-auto">
        {budget.isSample && <SampleBar onStartOwn={leaveSample} />}

        <Header
          selectedMonth={budget.selectedMonth}
          availableMonths={budget.availableMonths}
          onMonthChange={budget.setSelectedMonth}
          onOpenSettings={() => setShowSettings(true)}
        />

        <BudgetHero
          income={budget.state.income}
          spent={budget.totalSpent}
          allocated={budget.allocated}
          unassigned={budget.unassigned}
          onEditIncome={() => setShowEditIncome(true)}
        />

        <CategoryBreakdown categories={budget.state.categories} />

        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-2xl text-ink">Envelopes</h2>
          <button
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center gap-1.5 text-sm font-medium bg-ink text-cream rounded-full pl-3 pr-4 py-2 hover:bg-[#243562] transition-colors"
          >
            <Plus size={16} />
            New envelope
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 rise">
          {budget.state.categories.map((c) => (
            <CategoryCard
              key={c.id}
              category={c}
              spent={budget.spentByCategory[c.id] ?? 0}
              paymentCount={budget.state.transactions.filter((t) => t.categoryId === c.id).length}
              onOpen={() => setOpenCategoryId(c.id)}
              onUpdate={(patch) => budget.updateCategory(c.id, patch)}
              onDelete={() => budget.deleteCategory(c.id)}
              dragProps={{
                isDragging: draggedId === c.id,
                isDragOver: dragOverId === c.id && draggedId !== c.id,
                onGripPointerDown: startReorder(c.id),
              }}
            />
          ))}
        </div>

        {budget.state.categories.length === 0 && (
          <p className="text-sm text-ink-soft mt-6">
            Add your first envelope, groceries, rent, whatever you spend on most, to start tracking.
          </p>
        )}
      </div>

      {showCategoryModal && (
        <CategoryModal
          unassigned={budget.unassigned}
          onClose={() => setShowCategoryModal(false)}
          onSave={(name, allocated, icon) => {
            budget.addCategory(name, allocated, icon);
            setShowCategoryModal(false);
          }}
        />
      )}

      {openCategory && (
        <CategoryDetail
          category={openCategory}
          transactions={budget.monthTransactions.filter((t) => t.categoryId === openCategory.id)}
          spent={budget.spentByCategory[openCategory.id] ?? 0}
          onClose={() => setOpenCategoryId(null)}
          onAddTransaction={(amount, note, date) =>
            budget.addTransaction(openCategory.id, amount, note, date)
          }
          onUpdateTransaction={budget.updateTransaction}
          onDeleteTransaction={budget.deleteTransaction}
        />
      )}

      {showEditIncome && (
        <EditIncomeModal
          income={budget.state.income}
          onClose={() => setShowEditIncome(false)}
          onSave={(income) => {
            budget.setIncome(income);
            setShowEditIncome(false);
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onReset={() => {
            if (budget.isSample) {
              leaveSample();
              return;
            }
            clearState();
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
