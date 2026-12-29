import { useState, useMemo } from 'react';
import { Pencil, Check, X, AlertTriangle } from 'lucide-react';
import BudgetCard from '../components/BudgetCard';
import TransactionList from '../components/TransactionList';
import { EXPENSE_CATEGORIES, CATEGORY_COLORS } from '../utils/constants';
import {
  formatCurrency,
  getCurrentMonthKey,
  getMonthKey,
  formatMonthLabel,
  getDaysRemainingInMonth,
} from '../utils/formatters';

export default function Budget({
  transactions,
  monthlyBudget,
  categoryBudgets,
  onUpdateBudget,
  onUpdateCategoryBudget,
  onEditTransaction,
  onDeleteTransaction,
  onAddTransaction,
}) {
  const currentMonthKey = getCurrentMonthKey();
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);
  const [editingCat, setEditingCat] = useState(null);
  const [catInput, setCatInput] = useState('');
  const [catError, setCatError] = useState('');

  const availableMonths = useMemo(() => {
    const set = new Set([currentMonthKey]);
    transactions.forEach((tx) => {
      const k = getMonthKey(tx.date);
      if (k) set.add(k);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions, currentMonthKey]);

  const monthExpenses = useMemo(() => {
    return transactions
      .filter((tx) => tx.type === 'expense' && getMonthKey(tx.date) === selectedMonth)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [transactions, selectedMonth]);

  const totalSpent = useMemo(
    () => monthExpenses.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0),
    [monthExpenses]
  );

  const spentByCategory = useMemo(() => {
    const map = {};
    monthExpenses.forEach((tx) => {
      const cat = tx.category || 'Other';
      map[cat] = (map[cat] || 0) + (Number(tx.amount) || 0);
    });
    return map;
  }, [monthExpenses]);

  const totalAllocated = useMemo(() => {
    return EXPENSE_CATEGORIES.reduce(
      (sum, cat) => sum + (Number(categoryBudgets[cat]) || 0),
      0
    );
  }, [categoryBudgets]);

  const startEditCategory = (cat) => {
    setEditingCat(cat);
    setCatInput(String(categoryBudgets[cat] ?? 0));
    setCatError('');
  };

  const saveEditCategory = (cat) => {
    const num = Number(catInput);
    if (!Number.isFinite(num) || num < 0) {
      setCatError('Enter 0 or a positive amount.');
      return;
    }
    onUpdateCategoryBudget(cat, Math.round(num * 100) / 100);
    setEditingCat(null);
    setCatError('');
  };

  const monthLabel = formatMonthLabel(selectedMonth);
  const daysRemaining = getDaysRemainingInMonth(selectedMonth);

  return (
    <>
      <div className="period-toolbar">
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Monthly Budget Planner</h2>
          <p className="card-subtitle">
            Monitor your spending limit for {monthLabel} and fine-tune category targets.
          </p>
        </div>

        <select
          className="form-control filter-select"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          aria-label="Select budget month"
        >
          {availableMonths.map((mk) => (
            <option key={mk} value={mk}>
              {formatMonthLabel(mk)}
              {mk === currentMonthKey ? ' (Current)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Main Budget Progress Card */}
      <BudgetCard
        budget={monthlyBudget}
        spent={totalSpent}
        monthLabel={monthLabel}
        onUpdateBudget={onUpdateBudget}
        daysRemaining={daysRemaining}
      />

      {/* Category Budgets */}
      <section className="card" aria-label="Category budget targets">
        <div className="card-header">
          <div>
            <h2 className="card-title">Category Limits</h2>
            <p className="card-subtitle">
              Track individual spending categories for {monthLabel} · Allocated total:{' '}
              <strong className="tabular-nums">{formatCurrency(totalAllocated)}</strong>
            </p>
          </div>
        </div>

        <div className="category-budget-grid">
          {EXPENSE_CATEGORIES.map((cat) => {
            const limit = Number(categoryBudgets[cat]) || 0;
            const spent = spentByCategory[cat] || 0;
            const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
            const clamped = Math.min(100, pct);
            const isOver = limit > 0 && spent > limit;
            const isWarning = !isOver && limit > 0 && pct >= 80;
            const statusClass = isOver ? 'danger' : isWarning ? 'warning' : '';
            const color = CATEGORY_COLORS[cat] || '#64748B';

            return (
              <div key={cat} className="category-budget-item">
                <div className="category-budget-head">
                  <div className="category-dot-label">
                    <span
                      className="category-dot"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    <span>{cat}</span>
                  </div>
                  {editingCat !== cat ? (
                    <button
                      type="button"
                      className="action-icon-btn"
                      onClick={() => startEditCategory(cat)}
                      title={`Edit ${cat} budget`}
                      aria-label={`Edit ${cat} budget`}
                    >
                      <Pencil size={14} />
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="action-icon-btn"
                        style={{ color: 'var(--income)' }}
                        onClick={() => saveEditCategory(cat)}
                        aria-label="Save category budget"
                      >
                        <Check size={15} />
                      </button>
                      <button
                        type="button"
                        className="action-icon-btn"
                        onClick={() => setEditingCat(null)}
                        aria-label="Cancel edit"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}
                </div>

                {editingCat === cat && (
                  <div>
                    <div className="amount-input-wrap">
                      <span className="amount-prefix">₹</span>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        inputMode="decimal"
                        className={`form-control tabular-nums ${catError ? 'has-error' : ''}`}
                        value={catInput}
                        onChange={(e) => {
                          setCatInput(e.target.value);
                          if (catError) setCatError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEditCategory(cat);
                          if (e.key === 'Escape') setEditingCat(null);
                        }}
                        autoFocus
                      />
                    </div>
                    {catError && (
                      <div className="form-error" style={{ marginTop: 4 }}>
                        {catError}
                      </div>
                    )}
                  </div>
                )}

                <div className="category-budget-amounts tabular-nums">
                  <span>
                    <strong>{formatCurrency(spent)}</strong> spent
                  </span>
                  <span>of {formatCurrency(limit)}</span>
                </div>

                <div className="progress-track sm">
                  <div
                    className={`progress-fill ${statusClass}`}
                    style={{
                      width: `${clamped}%`,
                      ...(statusClass === '' ? { background: color } : {}),
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.76rem',
                  }}
                >
                  <span
                    className="tabular-nums"
                    style={{
                      color: isOver
                        ? 'var(--expense)'
                        : isWarning
                        ? 'var(--warning)'
                        : 'var(--text-muted)',
                      fontWeight: isOver || isWarning ? 600 : 500,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    {isOver && <AlertTriangle size={12} />}
                    {limit === 0
                      ? 'No limit set'
                      : isOver
                      ? `Over by ${formatCurrency(spent - limit)}`
                      : `${formatCurrency(limit - spent)} left`}
                  </span>
                  <span className="tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                    {limit > 0 ? `${pct}%` : '—'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Expenses for selected month */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Expenses Counted in {monthLabel}</h2>
            <p className="card-subtitle">
              {monthExpenses.length} expense {monthExpenses.length === 1 ? 'record' : 'records'}{' '}
              totaling <strong className="tabular-nums">{formatCurrency(totalSpent)}</strong>
            </p>
          </div>
        </div>

        <TransactionList
          transactions={monthExpenses}
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
          showTypeColumn={false}
          emptyTitle={`No expenses in ${monthLabel}`}
          emptyDescription="Expenses added for this month will automatically appear here and count toward your budget."
          emptyActionLabel="Add Expense"
          onEmptyAction={onAddTransaction}
        />
      </section>
    </>
  );
}
