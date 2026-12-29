import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function Toast({ toasts }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'error'
            ? AlertCircle
            : toast.variant === 'info'
            ? Info
            : CheckCircle2;
        return (
          <div key={toast.id} className={`toast ${toast.variant || 'success'}`}>
            <Icon
              size={18}
              style={{
                color:
                  toast.variant === 'error'
                    ? '#ef4444'
                    : toast.variant === 'info'
                    ? '#3b82f6'
                    : '#10b981',
                flexShrink: 0,
              }}
            />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
