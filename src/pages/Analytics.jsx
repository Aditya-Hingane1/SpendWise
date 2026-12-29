import { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Flame, PiggyBank, Receipt, BarChart3 } from 'lucide-react';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import ExpenseChart from '../components/ExpenseChart';
import EmptyState from '../components/EmptyState';
import { CATEGORY_COLORS } from '../utils/constants';
import {
  formatCurrency,
  formatShortCurrency,
  getMonthKey,
  getRecentMonthKeys,
  formatMonthLabel,
  formatDate,
} from '../utils/formatters';

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const val = payload[0].value ?? 0;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{label}</div>
      <div className="custom-tooltip-row">
        <span className="custom-tooltip-label">
          <span className="category-dot" style={{ backgroundColor: '#6366F1' }} />
          Expenses
        </span>
        <span className="custom-tooltip-value tabular-nums">{formatCurrency(val)}</span>
      </div>
    </div>
  );
}

export default function Analytics({ transactions }) {
  const [range, setRange] = useState('6m');

  const monthKeys = useMemo(() => {
    if (range === '6m') return getRecentMonthKeys(6);
    if (range === '12m') return getRecentMonthKeys(12);
    const set = new Set();
    transactions.forEach((tx) => {
      const mk = getMonthKey(tx.date);
      if (mk) set.add(mk);
    });
    return Array.from(set).sort();
  }, [range, transactions]);

  const scopedTransactions = useMemo(() => {
    if (range === 'all') return transactions;
    const allowed = new Set(monthKeys);
    return transactions.filter((tx) => allowed.has(getMonthKey(tx.date)));
  }, [transactions, monthKeys, range]);

  const monthlySeries = useMemo(() => {
    const map = {};
    monthKeys.forEach((k) => {
      map[k] = { key: k, label: formatMonthLabel(k, true), income: 0, expense: 0 };
    });

    scopedTransactions.forEach((tx) => {
      const k = getMonthKey(tx.date);
      if (map[k]) {
        if (tx.type === 'income') map[k].income += Number(tx.amount) || 0;
        else map[k].expense += Number(tx.amount) || 0;
      }
    });

    return monthKeys.map((k) => ({
      ...map[k],
      income: Math.round(map[k].income * 100) / 100,
      expense: Math.round(map[k].expense * 100) / 100,
    }));
  }, [monthKeys, scopedTransactions]);

  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCat = {};
    let largestExpense = null;

    scopedTransactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        income += amt;
      } else {
        expense += amt;
        const cat = tx.category || 'Other';
        if (!byCat[cat]) byCat[cat] = { name: cat, amount: 0, count: 0 };
        byCat[cat].amount += amt;
        byCat[cat].count += 1;
        if (!largestExpense || amt > Number(largestExpense.amount)) {
          largestExpense = tx;
        }
      }
    });

    const activeMonths = monthlySeries.filter((m) => m.expense > 0 || m.income > 0).length || 1;
    const avgMonthlyExpense = expense / activeMonths;
    const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;

    const categoryBreakdown = Object.values(byCat)
      .sort((a, b) => b.amount - a.amount)
      .map((item) => ({
        ...item,
        percentage: expense > 0 ? Math.round((item.amount / expense) * 1000) / 10 : 0,
        color: CATEGORY_COLORS[item.name] || '#64748B',
      }));

    return {
      income,
      expense,
      avgMonthlyExpense,
      savingsRate,
      topCategory: categoryBreakdown[0] || null,
      largestExpense,
      categoryBreakdown,
    };
  }, [scopedTransactions, monthlySeries]);

  const hasExpenses = stats.expense > 0;

  return (
    <>
      <div className="period-toolbar">
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Spending & Cash Flow Insights</h2>
          <p className="card-subtitle">
            All charts recalculate automatically whenever transactions change.
          </p>
        </div>

        <div className="chart-tabs" role="tablist" aria-label="Analytics time range">
          {[
            { id: '6m', label: 'Last 6 Months' },
            { id: '12m', label: 'Last 12 Months' },
            { id: 'all', label: 'All Time' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={range === opt.id}
              className={`chart-tab ${range === opt.id ? 'active' : ''}`}
              onClick={() => setRange(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analytics KPI Strip */}
      <section className="summary-grid">
        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Savings Rate</span>
            <div className="summary-icon income">
              <PiggyBank size={20} />
            </div>
          </div>
          <div
            className={`summary-value tabular-nums ${
              stats.savingsRate >= 0 ? 'income' : 'expense'
            }`}
          >
            {stats.savingsRate}%
          </div>
          <div className="summary-footer">
            <span>
              Net: {formatCurrency(stats.income - stats.expense, { compact: true })}
            </span>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Avg. Monthly Spend</span>
            <div className="summary-icon balance">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="summary-value tabular-nums">
            {formatCurrency(stats.avgMonthlyExpense)}
          </div>
          <div className="summary-footer">
            <span>Total spent: {formatCurrency(stats.expense, { compact: true })}</span>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Top Category</span>
            <div className="summary-icon budget">
              <Flame size={20} />
            </div>
          </div>
          <div className="summary-value" style={{ fontSize: '1.45rem' }}>
            {stats.topCategory ? stats.topCategory.name : '—'}
          </div>
          <div className="summary-footer">
            <span>
              {stats.topCategory
                ? `${formatCurrency(stats.topCategory.amount)} (${stats.topCategory.percentage}%)`
                : 'No expenses recorded'}
            </span>
          </div>
        </article>

        <article className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Largest Expense</span>
            <div className="summary-icon expense">
              <Receipt size={20} />
            </div>
          </div>
          <div className="summary-value expense tabular-nums">
            {stats.largestExpense ? formatCurrency(stats.largestExpense.amount) : '₹0.00'}
          </div>
          <div className="summary-footer">
            <span
              style={{
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {stats.largestExpense
                ? `${stats.largestExpense.title} · ${formatDate(stats.largestExpense.date)}`
                : 'No expenses in range'}
            </span>
          </div>
        </article>
      </section>

      {/* Main Bar Chart */}
      <IncomeExpenseChart
        data={monthlySeries}
        title="Monthly Income vs Expenses"
        subtitle="Compare monthly earnings against total spending"
        tall
      />

      <div className="analytics-grid">
        {/* Donut Chart */}
        <ExpenseChart
          transactions={scopedTransactions}
          title="Category-Wise Expenses"
          subtitle="Proportional breakdown of your spending"
          maxLegendItems={8}
        />

        {/* Spending Trend Area Chart */}
        <section className="card" aria-label="Spending trend chart">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Spending Trend</h2>
              <p className="card-subtitle">Track how your total expenses move over time</p>
            </div>
          </div>

          {!hasExpenses ? (
            <EmptyState
              icon={BarChart3}
              title="No expense trend data"
              description="Add expense records to view your monthly spending trajectory."
            />
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlySeries}
                  margin={{ top: 10, right: 10, left: -6, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="var(--chart-grid)"
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                    dy={6}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
                    tickFormatter={formatShortCurrency}
                    width={56}
                  />
                  <Tooltip content={<TrendTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="#6366F1"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#spendGradient)"
                    activeDot={{ r: 5, strokeWidth: 0, fill: '#6366F1' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Detailed Category Summary */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Detailed Spending Summary</h2>
            <p className="card-subtitle">
              Exact totals, transaction counts, and share of spending per category
            </p>
          </div>
        </div>

        {stats.categoryBreakdown.length === 0 ? (
          <EmptyState
            title="No category data yet"
            description="Once you log expenses, your detailed category ranking will appear here."
          />
        ) : (
          <div className="breakdown-list">
            {stats.categoryBreakdown.map((item) => (
              <div key={item.name} className="breakdown-item">
                <div className="breakdown-item-top">
                  <div className="category-dot-label">
                    <span
                      className="category-dot"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span>{item.name}</span>
                    <span className="breakdown-count">
                      ({item.count} {item.count === 1 ? 'transaction' : 'transactions'})
                    </span>
                  </div>
                  <div className="tabular-nums" style={{ display: 'flex', gap: 12 }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      {item.percentage}%
                    </span>
                    <strong style={{ fontWeight: 700 }}>{formatCurrency(item.amount)}</strong>
                  </div>
                </div>
                <div className="progress-track sm">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.max(2, item.percentage)}%`,
                      background: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
