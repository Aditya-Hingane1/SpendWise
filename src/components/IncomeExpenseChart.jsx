import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { formatCurrency, formatShortCurrency } from '../utils/formatters';
import EmptyState from './EmptyState';

function CustomBarTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const income = payload.find((p) => p.dataKey === 'income')?.value ?? 0;
  const expense = payload.find((p) => p.dataKey === 'expense')?.value ?? 0;
  const net = income - expense;

  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{label}</div>
      <div className="custom-tooltip-row">
        <span className="custom-tooltip-label">
          <span className="category-dot" style={{ backgroundColor: '#10B981' }} />
          Income
        </span>
        <span className="custom-tooltip-value tabular-nums" style={{ color: '#34D399' }}>
          {formatCurrency(income)}
        </span>
      </div>
      <div className="custom-tooltip-row">
        <span className="custom-tooltip-label">
          <span className="category-dot" style={{ backgroundColor: '#EF4444' }} />
          Expenses
        </span>
        <span className="custom-tooltip-value tabular-nums" style={{ color: '#F87171' }}>
          {formatCurrency(expense)}
        </span>
      </div>
      <div
        className="custom-tooltip-row"
        style={{
          marginTop: 6,
          paddingTop: 6,
          borderTop: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <span className="custom-tooltip-label">Net</span>
        <span
          className="custom-tooltip-value tabular-nums"
          style={{ color: net >= 0 ? '#34D399' : '#F87171' }}
        >
          {net >= 0 ? '+' : ''}
          {formatCurrency(net)}
        </span>
      </div>
    </div>
  );
}

export default function IncomeExpenseChart({
  data,
  title = 'Income vs Expenses',
  subtitle = 'Monthly cash flow comparison',
  tall = false,
  headerRight,
}) {
  const hasValues = data.some((d) => d.income > 0 || d.expense > 0);

  return (
    <section className="card" aria-label="Monthly income versus expenses chart">
      <div className="card-header">
        <div>
          <h2 className="card-title">{title}</h2>
          <p className="card-subtitle">{subtitle}</p>
        </div>
        {headerRight}
      </div>

      {!hasValues ? (
        <EmptyState
          icon={BarChart3}
          title="No monthly data yet"
          description="Record income and expense transactions to compare your monthly cash flow."
        />
      ) : (
        <div className={`chart-container ${tall ? 'tall' : ''}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 20, left: -2, bottom: 4 }}
              barGap={6}
            >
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
              <Tooltip
                content={<CustomBarTooltip />}
                cursor={{ fill: 'var(--bg-hover)', opacity: 0.6 }}
              />
              <Legend
                iconType="circle"
                iconSize={9}
                wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="#10B981"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="expense"
                name="Expenses"
                fill="#EF4444"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
