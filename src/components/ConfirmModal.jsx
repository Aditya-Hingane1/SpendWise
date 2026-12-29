import { Trash2, X } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function ConfirmModal({
  isOpen,
  title = 'Delete Transaction',
  message,
  transaction,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onCancel}>
      <div className="modal-content sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ marginBottom: 8 }}>
          <div className="confirm-icon-wrap" style={{ marginBottom: 0 }}>
            <Trash2 size={22} />
          </div>
          <button
            type="button"
            className="action-icon-btn"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
          >
            <X size={18} />
          </button>
        </div>

        <h3 className="modal-title">{title}</h3>
        <p className="modal-subtitle" style={{ marginTop: 8, lineHeight: 1.5 }}>
          {message ||
            'Are you sure you want to delete this transaction? This will immediately update your balance, budget, and charts.'}
        </p>

        {transaction && (
          <div
            style={{
              marginTop: 14,
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface-muted)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{transaction.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {transaction.category} · {transaction.date}
              </div>
            </div>
            <div
              className={`tx-amount tabular-nums ${
                transaction.type === 'income' ? 'income' : 'expense'
              }`}
            >
              {transaction.type === 'income' ? '+' : '-'}
              {formatCurrency(transaction.amount)}
            </div>
          </div>
        )}

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
