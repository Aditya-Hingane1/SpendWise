import { useState, useMemo } from 'react';
import { Search, RotateCcw, Download, Plus, Database } from 'lucide-react';
import TransactionList from '../components/TransactionList';
import { CATEGORIES } from '../utils/constants';
import {
  formatCurrency,
  getMonthKey,
  formatMonthLabel,
  exportTransactionsToCSV,
} from '../utils/formatters';

export default function Transactions({
  transactions,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onRestoreSampleData,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  const availableMonths = useMemo(() => {
    const set = new Set();
    transactions.forEach((tx) => {
      const k = getMonthKey(tx.date);
      if (k) set.add(k);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (monthFilter !== 'all' && getMonthKey(tx.date) !== monthFilter) return false;
      if (q) {
        const titleMatch = (tx.title || '').toLowerCase().includes(q);
        const noteMatch = (tx.note || '').toLowerCase().includes(q);
        const catMatch = (tx.category || '').toLowerCase().includes(q);
        if (!titleMatch && !noteMatch && !catMatch) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'date-asc') return (a.date || '').localeCompare(b.date || '');
      if (sortBy === 'amount-desc') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'amount-asc') return Number(a.amount) - Number(b.amount);
      return (b.date || '').localeCompare(a.date || '');
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, monthFilter, sortBy]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach((tx) => {
      if (tx.type === 'income') income += Number(tx.amount) || 0;
      else expense += Number(tx.amount) || 0;
    });
    return {
      count: filteredTransactions.length,
      income,
      expense,
      net: income - expense,
    };
  }, [filteredTransactions]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    monthFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMonthFilter('all');
    setSortBy('date-desc');
  };

  const handleExportFiltered = () => {
    if (filteredTransactions.length === 0) return;
    exportTransactionsToCSV(
      filteredTransactions,
      hasActiveFilters ? 'spendwise-filtered-transactions.csv' : 'spendwise-transactions.csv'
    );
    onNotify?.(`Exported ${filteredTransactions.length} transactions to CSV.`, 'info');
  };

  return (
    <>
      {/* Summary Strip */}
      <section className="filter-summary-strip" aria-label="Filtered transaction totals">
        <div className="mini-stat">
          <div className="mini-stat-label">Showing Records</div>
          <div className="mini-stat-value tabular-nums">{summary.count}</div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-label">Total Income</div>
          <div className="mini-stat-value income tabular-nums">
            {formatCurrency(summary.income)}
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-label">Total Expenses</div>
          <div className="mini-stat-value expense tabular-nums">
            {formatCurrency(summary.expense)}
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-label">Net Flow</div>
          <div
            className={`mini-stat-value tabular-nums ${
              summary.net >= 0 ? 'income' : 'expense'
            }`}
          >
            {summary.net >= 0 ? '+' : ''}
            {formatCurrency(summary.net)}
          </div>
        </div>
      </section>

      {/* Filter Toolbar & Table */}
      <section className="card">
        <div className="section-heading-row" style={{ marginBottom: 16 }}>
          <div>
            <h2 className="card-title">All Transactions</h2>
            <p className="card-subtitle">
              Search by title, filter by category or type, and edit or delete entries.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportFiltered}
              disabled={filteredTransactions.length === 0}
            >
              <Download size={14} />
              Export Filtered CSV
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onAddTransaction}>
              <Plus size={15} />
              New Transaction
            </button>
          </div>
        </div>

        <div className="filters-bar" style={{ marginBottom: 20 }}>
          <div className="search-input-wrap">
            <Search size={16} className="search-input-icon" aria-hidden="true" />
            <input
              type="search"
              className="form-control"
              placeholder="Search transactions by title, category, or note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search transactions"
            />
          </div>

          <select
            className="form-control filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by type"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            className="form-control filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="form-control filter-select"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter by month"
          >
            <option value="all">All Months</option>
            {availableMonths.map((mk) => (
              <option key={mk} value={mk}>
                {formatMonthLabel(mk)}
              </option>
            ))}
          </select>

          <select
            className="form-control filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort transactions"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>

          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <RotateCcw size={14} />
              Reset
            </button>
          )}
        </div>

        <TransactionList
          transactions={filteredTransactions}
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
          emptyTitle={
            transactions.length === 0 ? 'No transactions yet' : 'No matching transactions'
          }
          emptyDescription={
            transactions.length === 0
              ? 'Your ledger is empty. Add a transaction or load sample data to explore SpendWise.'
              : 'Try adjusting your search keywords or clearing active filters.'
          }
          emptyActionLabel={transactions.length === 0 ? 'Add Transaction' : 'Clear Filters'}
          onEmptyAction={transactions.length === 0 ? onAddTransaction : resetFilters}
        />

        {transactions.length === 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: -20, paddingBottom: 16 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRestoreSampleData}>
              <Database size={14} />
              Load Sample Transactions
            </button>
          </div>
        )}
      </section>
    </>
  );
}
