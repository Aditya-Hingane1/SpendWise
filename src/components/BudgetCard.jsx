import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Pencil, Check, X, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function BudgetCard({
  budget,
  spent,
  monthLabel,
  onUpdateBudget,
  onManageClick,
  showManageLink = false,
  daysRemaining = 0,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(String(budget));
  const [error, setError] = useState('');

  useEffect(() => {
    setInputValue(String(budget));
  }, [budget]);

  const safeBudget = budget > 0 ? budget : 1;
  const rawPercent = (spent / safeBudget) * 100;
  const roundedPercent = Math.round(rawPercent);
  const clampedPercent = Math.min(100, Math.max(0, rawPercent));
  const remaining = budget - spent;
  const isOver = remaining < 0;
  const isWarning = !isOver && rawPercent >= 80;
  const statusClass = isOver ? 'danger' : isWarning ? 'warning' : '';

  const dailyAllowance =
    daysRemaining > 0 && remaining > 0 ? remaining / daysRemaining : 0;

  const handleSave = (e) => {
    e.preventDefault();
    const num = Number(inputValue);
    if (!Number.isFinite(num) || num <= 0) {
      setError('Enter a valid budget greater than ₹0.');
      return;
    }
    if (num > 10000000) {
      setError('Budget limit is unrealistically high.');
      return;
    }
    onUpdateBudget(Math.round(num * 100) / 100);
    setError('');
    setIsEditing(false);
  };

  const handleCancel = () => {
    setInputValue(String(budget));
    setError('');
    setIsEditing(false);
  };

  return (
    <section className="card" aria-label="Monthly budget overview">
      <div className="card-header">
        <div>
          <h2 className="card-title">Monthly Budget</h2>
          <p className="card-subtitle">{monthLabel} spending limit</p>
        </div>
        {!isEditing && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setIsEditing(true)}
          >
            <Pencil size={13} />
            Set Limit
          </button>
        )}
      </div>

      <div className="budget-hero-row">
        <div>
          <div className="budget-spent-big tabular-nums">{formatCurrency(spent)}</div>
          <div className="budget-limit-muted tabular-nums">
            spent of {formatCurrency(budget)} budget
          </div>
        </div>
        <span className={`budget-percent-badge tabular-nums ${statusClass}`}>
          {roundedPercent}% used
        </span>
      </div>

      <div className="progress-track lg" role="progressbar" aria-valuenow={roundedPercent} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`progress-fill ${statusClass}`}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>

      {isEditing && (
        <form onSubmit={handleSave} style={{ marginTop: 14 }} noValidate>
          <div className="budget-edit-inline">
            <div className="amount-input-wrap" style={{ flex: 1 }}>
              <span className="amount-prefix">₹</span>
              <input
                type="number"
                step="any"
                min="0.01"
                inputMode="decimal"
                className={`form-control tabular-nums ${error ? 'has-error' : ''}`}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (error) setError('');
                }}
                aria-label="Monthly budget limit"
                autoFocus
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              <Check size={15} />
              Save
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleCancel}>
              <X size={15} />
            </button>
          </div>
          {error && (
            <div className="form-error" style={{ marginTop: 6 }}>
              {error}
            </div>
          )}
        </form>
      )}

      <div className="budget-stats-row">
        <div className="budget-stat-box">
          <div className="budget-stat-label">Total Budget</div>
          <div className="budget-stat-value tabular-nums">{formatCurrency(budget)}</div>
        </div>
        <div className="budget-stat-box">
          <div className="budget-stat-label">Spent</div>
          <div className="budget-stat-value expense tabular-nums">{formatCurrency(spent)}</div>
        </div>
        <div className="budget-stat-box">
          <div className="budget-stat-label">{isOver ? 'Over By' : 'Remaining'}</div>
          <div className={`budget-stat-value tabular-nums ${isOver ? 'expense' : 'income'}`}>
            {formatCurrency(Math.abs(remaining))}
          </div>
        </div>
      </div>

      {isOver ? (
        <div className="alert-banner danger" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Budget exceeded!</strong> You have spent{' '}
            <strong className="tabular-nums">{formatCurrency(Math.abs(remaining))}</strong> over
            your {formatCurrency(budget)} limit for {monthLabel}.
          </div>
        </div>
      ) : isWarning ? (
        <div className="alert-banner warning" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Approaching budget limit.</strong> Only{' '}
            <strong className="tabular-nums">{formatCurrency(remaining)}</strong> left (
            {100 - roundedPercent}% remaining) for {monthLabel}.
          </div>
        </div>
      ) : (
        <div className="alert-banner safe">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>You&apos;re on track.</strong>{' '}
            {daysRemaining > 0 ? (
              <>
                Safe daily spend is about{' '}
                <strong className="tabular-nums">{formatCurrency(dailyAllowance)}</strong> for the
                remaining {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'}.
              </>
            ) : (
              <>
                You finished {monthLabel} with{' '}
                <strong className="tabular-nums">{formatCurrency(remaining)}</strong> under budget.
              </>
            )}
          </div>
        </div>
      )}

      {showManageLink && onManageClick && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ marginTop: 12, paddingLeft: 4 }}
          onClick={onManageClick}
        >
          Manage category budgets <ArrowRight size={14} />
        </button>
      )}
    </section>
  );
}
