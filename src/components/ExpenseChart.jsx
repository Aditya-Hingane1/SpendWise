import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';
import EmptyState from './EmptyState';

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{item.name}</div>
      <div className="custom-tooltip-row">
        <span className="custom-tooltip-label">
          <span className="category-dot" style={{ backgroundColor: item.color }} />
          Spent
        </span>
        <span className="custom-tooltip-value tabular-nums">{formatCurrency(item.value)}</span>
      </div>
      <div className="custom-tooltip-row">
        <span className="custom-tooltip-label">Share</span>
        <span className="custom-tooltip-value tabular-nums">{item.percentage}%</span>
      </div>
      <div className="custom-tooltip-row">
        <span className="custom-tooltip-label">Records</span>
        <span className="custom-tooltip-value tabular-nums">{item.count}</span>
      </div>
    </div>
  );
}

export default function ExpenseChart({
  transactions,
  title = 'Expense Breakdown',
  subtitle = 'Category-wise spending distribution',
  maxLegendItems = 7,
}) {
  const expenses = transactions.filter((tx) => tx.type === 'expense');
  const totalExpenses = expenses.reduce((sum, tx) => sum + Number(tx.amount), 0);

  const grouped = expenses.reduce((acc, tx) => {
    const cat = tx.category || 'Other';
    if (!acc[cat]) acc[cat] = { name: cat, value: 0, count: 0 };
    acc[cat].value += Number(tx.amount);
    acc[cat].count += 1;
    return acc;
  }, {});

  const data = Object.values(grouped)
    .sort((a, b) => b.value - a.value)
    .map((item) => ({
      ...item,
      value: Math.round(item.value * 100) / 100,
      color: CATEGORY_COLORS[item.name] || '#64748B',
      percentage: totalExpenses > 0 ? Math.round((item.value / totalExpenses) * 1000) / 10 : 0,
    }));

  return (
    <section className="card" aria-label="Category-wise expense breakdown">
      <div className="card-header">
        <div>
          <h2 className="card-title">{title}</h2>
          <p className="card-subtitle">{subtitle}</p>
        </div>
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={PieChartIcon}
          title="No expenses to chart"
          description="Add expense transactions to visualize your spending breakdown by category."
        />
      ) : (
        <div className="donut-layout">
          <div className="donut-chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="64%"
                  outerRadius="90%"
                  paddingAngle={2.5}
                  stroke="none"
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center-label">
              <span className="donut-center-title">Total Spent</span>
              <span className="donut-center-amount tabular-nums">
                {formatCurrency(totalExpenses, { compact: totalExpenses >= 10000 })}
              </span>
            </div>
          </div>

          <div className="chart-legend-list">
            {data.slice(0, maxLegendItems).map((item) => (
              <div key={item.name} className="chart-legend-row">
                <div className="chart-legend-left">
                  <span
                    className="category-dot"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="chart-legend-name">{item.name}</span>
                </div>
                <div className="chart-legend-right tabular-nums">
                  <span className="chart-legend-pct">{item.percentage}%</span>
                  <span className="chart-legend-amount">{formatCurrency(item.value)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
