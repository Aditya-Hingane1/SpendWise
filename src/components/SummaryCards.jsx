import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function SummaryCards({
  totalBalance,
  totalIncome,
  totalExpenses,
  monthlyBudget,
  monthlyExpenses,
  monthlyIncome,
  currentMonthLabel,
}) {
  const safeBudget = monthlyBudget > 0 ? monthlyBudget : 1;
  const budgetPct = Math.round((monthlyExpenses / safeBudget) * 100);
  const remaining = monthlyBudget - monthlyExpenses;
  const isOver = remaining < 0;
  const isWarning = !isOver && budgetPct >= 80;

  const savingsRate =
    monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100) : 0;

  return (
    <section className="summary-grid" aria-label="Financial summary">
      {/* Total Balance */}
      <article className="summary-card">
        <div className="summary-card-top">
          <span className="summary-label">Total Balance</span>
          <div className="summary-icon balance" aria-hidden="true">
            <Wallet size={20} />
          </div>
        </div>
        <div
          className="summary-value tabular-nums"
          style={{ color: totalBalance < 0 ? 'var(--expense)' : 'var(--text-primary)' }}
        >
          {formatCurrency(totalBalance)}
        </div>
        <div className="summary-footer">
          <span>All-time net cash flow</span>
          <span className={`trend-pill ${savingsRate >= 0 ? 'positive' : 'negative'}`}>
            {savingsRate >= 0 ? `${savingsRate}% saved` : 'Deficit'}
          </span>
        </div>
      </article>

      {/* Total Income */}
      <article className="summary-card">
        <div className="summary-card-top">
          <span className="summary-label">Total Income</span>
          <div className="summary-icon income" aria-hidden="true">
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="summary-value income tabular-nums">{formatCurrency(totalIncome)}</div>
        <div className="summary-footer">
          <span>{currentMonthLabel}: {formatCurrency(monthlyIncome, { compact: true })}</span>
          <span className="trend-pill positive">Inflow</span>
        </div>
      </article>

      {/* Total Expenses */}
      <article className="summary-card">
        <div className="summary-card-top">
          <span className="summary-label">Total Expenses</span>
          <div className="summary-icon expense" aria-hidden="true">
            <TrendingDown size={20} />
          </div>
        </div>
        <div className="summary-value expense tabular-nums">{formatCurrency(totalExpenses)}</div>
        <div className="summary-footer">
          <span>{currentMonthLabel}: {formatCurrency(monthlyExpenses, { compact: true })}</span>
          <span className="trend-pill negative">Outflow</span>
        </div>
      </article>

      {/* Monthly Budget */}
      <article className="summary-card">
        <div className="summary-card-top">
          <span className="summary-label">Monthly Budget</span>
          <div
            className={`summary-icon budget ${isOver ? 'over' : isWarning ? '' : 'safe'}`}
            aria-hidden="true"
          >
            <Target size={20} />
          </div>
        </div>
        <div className="summary-value tabular-nums">{formatCurrency(monthlyBudget)}</div>
        <div className="summary-footer">
          <span>
            {isOver
              ? `Over by ${formatCurrency(Math.abs(remaining))}`
              : `${formatCurrency(remaining)} remaining`}
          </span>
          <span
            className={`trend-pill ${
              isOver ? 'negative' : isWarning ? 'warning' : 'positive'
            }`}
          >
            {isOver ? (
              <>
                <AlertTriangle size={12} /> {budgetPct}%
              </>
            ) : (
              <>
                <CheckCircle2 size={12} /> {budgetPct}%
              </>
            )}
          </span>
        </div>
      </article>
    </section>
  );
}
