import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import EmptyState from './EmptyState';

export default function TransactionList({
  transactions,
  onEdit,
  onDelete,
  showTypeColumn = true,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
}) {
  if (!transactions || transactions.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'No transactions yet'}
        description={
          emptyDescription ||
          'Add your first income or expense transaction to start tracking your finances.'
        }
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <>
      {/* Desktop / Tablet Table */}
      <div className="table-wrapper">
        <table className={`tx-table ${showTypeColumn ? '' : 'compact'}`}>
          <thead>
            <tr>
              <th>Transaction</th>
              <th>Category</th>
              {showTypeColumn && <th>Type</th>}
              <th>Date</th>
              <th className="align-right">Amount</th>
              <th className="align-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => {
              const isIncome = tx.type === 'income';
              const dotColor = CATEGORY_COLORS[tx.category] || '#64748B';
              return (
                <tr key={tx.id}>
                  <td>
                    <div className="tx-title-cell">
                      <div
                        className={`tx-type-avatar ${isIncome ? 'income' : 'expense'}`}
                        aria-hidden="true"
                      >
                        {isIncome ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="tx-title-text">{tx.title}</div>
                        {tx.note && <div className="tx-note-text">{tx.note}</div>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="category-badge">
                      <span
                        className="category-dot"
                        style={{ backgroundColor: dotColor }}
                        aria-hidden="true"
                      />
                      {tx.category}
                    </span>
                  </td>
                  {showTypeColumn && (
                    <td>
                      <span className={`type-badge ${isIncome ? 'income' : 'expense'}`}>
                        {isIncome ? 'Income' : 'Expense'}
                      </span>
                    </td>
                  )}
                  <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {formatDate(tx.date)}
                  </td>
                  <td className="align-right">
                    <span
                      className={`tx-amount tabular-nums ${isIncome ? 'income' : 'expense'}`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </span>
                  </td>
                  <td className="align-right">
                    <div className="tx-actions">
                      <button
                        type="button"
                        className="action-icon-btn"
                        onClick={() => onEdit(tx)}
                        title="Edit transaction"
                        aria-label={`Edit ${tx.title}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="action-icon-btn danger"
                        onClick={() => onDelete(tx)}
                        title="Delete transaction"
                        aria-label={`Delete ${tx.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="tx-mobile-list">
        {transactions.map((tx) => {
          const isIncome = tx.type === 'income';
          const dotColor = CATEGORY_COLORS[tx.category] || '#64748B';
          return (
            <div key={tx.id} className="tx-mobile-card">
              <div className="tx-mobile-top">
                <div className="tx-title-cell" style={{ minWidth: 0 }}>
                  <div
                    className={`tx-type-avatar ${isIncome ? 'income' : 'expense'}`}
                    aria-hidden="true"
                  >
                    {isIncome ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      className="tx-title-text"
                      style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {tx.title}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {formatDate(tx.date)}
                    </div>
                  </div>
                </div>
                <span className={`tx-amount tabular-nums ${isIncome ? 'income' : 'expense'}`}>
                  {isIncome ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </span>
              </div>

              <div className="tx-mobile-bottom">
                <span className="category-badge">
                  <span
                    className="category-dot"
                    style={{ backgroundColor: dotColor }}
                    aria-hidden="true"
                  />
                  {tx.category}
                </span>
                <div className="tx-actions">
                  <button
                    type="button"
                    className="action-icon-btn"
                    onClick={() => onEdit(tx)}
                    aria-label={`Edit ${tx.title}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="action-icon-btn danger"
                    onClick={() => onDelete(tx)}
                    aria-label={`Delete ${tx.title}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
