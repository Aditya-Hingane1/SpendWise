import { ReceiptText } from 'lucide-react';

export default function EmptyState({
  icon: Icon = ReceiptText,
  title = 'No transactions found',
  description = 'Get started by adding your first income or expense transaction.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={24} />
      </div>
      <h4 className="empty-state-title">{title}</h4>
      <p className="empty-state-desc">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
