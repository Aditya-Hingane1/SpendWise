import { useState, useEffect } from 'react';
import { X, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '../utils/constants';
import { getTodayISO } from '../utils/formatters';

const INITIAL_FORM = {
  title: '',
  amount: '',
  type: 'expense',
  category: 'Food',
  date: getTodayISO(),
  note: '',
};

export default function TransactionForm({
  isOpen,
  editingTransaction,
  onSubmit,
  onClose,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setForm({
        title: editingTransaction.title || '',
        amount: String(editingTransaction.amount ?? ''),
        type: editingTransaction.type || 'expense',
        category: editingTransaction.category || 'Other',
        date: editingTransaction.date || getTodayISO(),
        note: editingTransaction.note || '',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        date: getTodayISO(),
      });
    }
    setErrors({});
  }, [isOpen, editingTransaction]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const next = {};
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      next.title = 'Please enter a transaction title.';
    } else if (trimmedTitle.length < 2) {
      next.title = 'Title must be at least 2 characters.';
    } else if (trimmedTitle.length > 80) {
      next.title = 'Title must be 80 characters or fewer.';
    }

    const numericAmount = Number(form.amount);
    if (form.amount === '' || form.amount === null) {
      next.amount = 'Please enter an amount.';
    } else if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      next.amount = 'Amount must be greater than zero.';
    } else if (numericAmount > 100000000) {
      next.amount = 'Amount looks too large. Please verify.';
    }

    if (!CATEGORIES.includes(form.category)) {
      next.category = 'Please choose a valid category.';
    }

    if (!form.date) {
      next.date = 'Please select a transaction date.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleTypeChange = (type) => {
    setForm((prev) => {
      let nextCategory = prev.category;
      if (!editingTransaction) {
        if (type === 'income' && prev.category === 'Food') nextCategory = 'Salary';
        if (type === 'expense' && prev.category === 'Salary') nextCategory = 'Food';
      }
      return { ...prev, type, category: nextCategory };
    });
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      ...(editingTransaction ? { id: editingTransaction.id } : {}),
      title: form.title.trim(),
      amount: Math.round(Number(form.amount) * 100) / 100,
      type: form.type,
      category: form.category,
      date: form.date,
      note: form.note.trim(),
    });
  };

  const isEditing = Boolean(editingTransaction);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={onClose}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="tx-modal-title" className="modal-title">
              {isEditing ? 'Edit Transaction' : 'Add New Transaction'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update the details below and save your changes.'
                : 'Record an income or expense to keep SpendWise up to date.'}
            </p>
          </div>
          <button
            type="button"
            className="action-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {/* Type Selector */}
          <div className="form-group">
            <label className="form-label">Transaction Type</label>
            <div className="type-toggle-group">
              <button
                type="button"
                className={`type-toggle-btn expense ${form.type === 'expense' ? 'active' : ''}`}
                onClick={() => handleTypeChange('expense')}
              >
                <ArrowUpRight size={17} />
                Expense
              </button>
              <button
                type="button"
                className={`type-toggle-btn income ${form.type === 'income' ? 'active' : ''}`}
                onClick={() => handleTypeChange('income')}
              >
                <ArrowDownLeft size={17} />
                Income
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="tx-title">
              Title
            </label>
            <input
              id="tx-title"
              type="text"
              className={`form-control ${errors.title ? 'has-error' : ''}`}
              placeholder={
                form.type === 'income'
                  ? 'e.g., Monthly Salary, Freelance Invoice'
                  : 'e.g., Grocery Shopping, Coffee'
              }
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              autoFocus
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          {/* Amount + Date */}
          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label" htmlFor="tx-amount">
                Amount (INR)
              </label>
              <div className="amount-input-wrap">
                <span className="amount-prefix">₹</span>
                <input
                  id="tx-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  inputMode="decimal"
                  className={`form-control tabular-nums ${errors.amount ? 'has-error' : ''}`}
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => handleChange('amount', e.target.value)}
                />
              </div>
              {errors.amount && <span className="form-error">{errors.amount}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-date">
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                className={`form-control ${errors.date ? 'has-error' : ''}`}
                value={form.date}
                onChange={(e) => handleChange('date', e.target.value)}
              />
              {errors.date && <span className="form-error">{errors.date}</span>}
            </div>
          </div>

          {/* Category */}
          <div className="form-group">
            <label className="form-label" htmlFor="tx-category">
              Category
            </label>
            <select
              id="tx-category"
              className={`form-control ${errors.category ? 'has-error' : ''}`}
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <span className="form-error">{errors.category}</span>}
          </div>

          {/* Optional Note */}
          <div className="form-group">
            <label className="form-label" htmlFor="tx-note">
              Note <span style={{ color: 'var(--text-subtle)', fontWeight: 400 }}>(optional)</span>
            </label>
            <input
              id="tx-note"
              type="text"
              className="form-control"
              placeholder="Add a brief description or memo"
              value={form.note}
              maxLength={120}
              onChange={(e) => handleChange('note', e.target.value)}
            />
          </div>

          <div className="modal-footer" style={{ marginTop: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
