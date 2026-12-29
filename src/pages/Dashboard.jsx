import { useMemo } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import SummaryCards from '../components/SummaryCards';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import ExpenseChart from '../components/ExpenseChart';
import BudgetCard from '../components/BudgetCard';
import TransactionList from '../components/TransactionList';
import {
  getCurrentMonthKey,
  getMonthKey,
  getRecentMonthKeys,
  formatMonthLabel,
  getDaysRemainingInMonth,
} from '../utils/formatters';

export default function Dashboard({
  transactions,
  monthlyBudget,
  onUpdateBudget,
  onEditTransaction,
  onDeleteTransaction,
  onAddTransaction,
  onNavigate,
}) {
  const currentMonthKey = getCurrentMonthKey();
  const currentMonthLabel = formatMonthLabel(currentMonthKey);
  const daysRemaining = getDaysRemainingInMonth(currentMonthKey);

  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    transactions.forEach((tx) => {
      const amount = Number(tx.amount) || 0;
      const inCurrentMonth = getMonthKey(tx.date) === currentMonthKey;
      if (tx.type === 'income') {
        totalIncome += amount;
        if (inCurrentMonth) monthlyIncome += amount;
      } else {
        totalExpenses += amount;
        if (inCurrentMonth) monthlyExpenses += amount;
      }
    });

    return {
      totalIncome,
      totalExpenses,
      totalBalance: totalIncome - totalExpenses,
      monthlyIncome,
      monthlyExpenses,
    };
  }, [transactions, currentMonthKey]);

  const currentMonthTransactions = useMemo(
    () => transactions.filter((tx) => getMonthKey(tx.date) === currentMonthKey),
    [transactions, currentMonthKey]
  );

  const chartData = useMemo(() => {
    const keys = getRecentMonthKeys(6);
    const map = {};
    keys.forEach((k) => {
      map[k] = { key: k, label: formatMonthLabel(k, true), income: 0, expense: 0 };
    });

    transactions.forEach((tx) => {
      const k = getMonthKey(tx.date);
      if (map[k]) {
        if (tx.type === 'income') {
          map[k].income += Number(tx.amount) || 0;
        } else {
          map[k].expense += Number(tx.amount) || 0;
        }
      }
    });

    return keys.map((k) => ({
      ...map[k],
      income: Math.round(map[k].income * 100) / 100,
      expense: Math.round(map[k].expense * 100) / 100,
    }));
  }, [transactions]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 6);
  }, [transactions]);

  return (
    <>
      <SummaryCards
        totalBalance={metrics.totalBalance}
        totalIncome={metrics.totalIncome}
        totalExpenses={metrics.totalExpenses}
        monthlyBudget={monthlyBudget}
        monthlyExpenses={metrics.monthlyExpenses}
        monthlyIncome={metrics.monthlyIncome}
        currentMonthLabel={formatMonthLabel(currentMonthKey, true)}
      />

      <div className="dashboard-grid">
        <div className="dashboard-column">
          <IncomeExpenseChart
            data={chartData}
            title="Monthly Spending Overview"
            subtitle="Income vs expenses across the last 6 months"
            headerRight={
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('analytics')}
              >
                Analytics <ArrowRight size={14} />
              </button>
            }
          />

          <section className="card" aria-label="Recent transactions">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Transactions</h2>
                <p className="card-subtitle">Your latest income and expense activity</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onNavigate('transactions')}
                >
                  View all <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <TransactionList
              transactions={recentTransactions}
              onEdit={onEditTransaction}
              onDelete={onDeleteTransaction}
              showTypeColumn={false}
              emptyTitle="No transactions recorded yet"
              emptyDescription="Start tracking your income and expenses by adding your first transaction."
              emptyActionLabel="Add Transaction"
              onEmptyAction={onAddTransaction}
            />
          </section>
        </div>

        <div className="dashboard-column">
          <BudgetCard
            budget={monthlyBudget}
            spent={metrics.monthlyExpenses}
            monthLabel={currentMonthLabel}
            onUpdateBudget={onUpdateBudget}
            showManageLink
            onManageClick={() => onNavigate('budget')}
            daysRemaining={daysRemaining}
          />

          <ExpenseChart
            transactions={
              currentMonthTransactions.some((t) => t.type === 'expense')
                ? currentMonthTransactions
                : transactions
            }
            title="Expense Breakdown"
            subtitle={
              currentMonthTransactions.some((t) => t.type === 'expense')
                ? `Spending by category for ${currentMonthLabel}`
                : 'All-time spending by category'
            }
          />

          {transactions.length === 0 && (
            <div className="card" style={{ textAlign: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={onAddTransaction}>
                <Plus size={16} /> Add Your First Transaction
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
